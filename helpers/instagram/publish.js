const { mkdirSync, readFileSync, writeFileSync } = require('node:fs')
const path = require('node:path')
const { parseArgs } = require('node:util')

const dotenv = require('dotenv')

const { createDraft, getInstagramChannel, uploadImage } = require('./buffer')
const { getAltText, getCaption } = require('./content')
const { getColors } = require('./getColors')
const { renderImage } = require('./renderImage')

const ROOT = path.join(__dirname, '..', '..')
const UPDATES_FILE = path.join(ROOT, '_data', 'updates.json')
const POSTS_FILE = path.join(ROOT, '_data', 'instagramPosts.json')
const OUTPUT_DIR = path.join(ROOT, '_instagram')

// Updates older than this are never posted
const START_DATE = '2026-12-26'

const readJson = file => JSON.parse(readFileSync(file, 'utf8'))

const getNewUpdates = (updates, posts) => {
  const dates = updates.map(update => update.datetime)
  const duplicate = dates.find((date, index) => dates.indexOf(date) !== index)

  if (duplicate) {
    throw new Error(`Several Finnish updates have the date ${duplicate}. Each update needs its own date.`)
  }

  const handled = new Set(posts.map(post => post.datetime))

  return updates
    .filter(update => update.datetime >= START_DATE && !handled.has(update.datetime))
    .sort((a, b) => a.datetime.localeCompare(b.datetime))
}

const createContent = async (update, colors) => {
  const caption = getCaption(update)
  const altText = getAltText(update, colors)
  const image = await renderImage(update, colors)
  const filename = `${update.datetime}.jpg`

  mkdirSync(OUTPUT_DIR, { recursive: true })
  writeFileSync(path.join(OUTPUT_DIR, filename), image)
  writeFileSync(path.join(OUTPUT_DIR, `${update.datetime}.txt`), `${caption}\n\n---\n\nAlt: ${altText}\n`)

  return { caption, altText, image, filename }
}

const main = async () => {
  const { values: options } = parseArgs({
    options: { 'dry-run': { type: 'boolean' }, 'colors': { type: 'string' } }
  })
  const dryRun = options['dry-run']
  dotenv.config({ path: path.join(ROOT, '.env'), quiet: true })
  const apiKey = process.env.BUFFER_API_KEY
  const posts = readJson(POSTS_FILE)
  const updates = getNewUpdates(readJson(UPDATES_FILE).fi, posts)

  if (updates.length === 0) {
    console.log('No new updates')
    return
  }

  if (!dryRun && !apiKey) {
    throw new Error('BUFFER_API_KEY is missing. Add it to .env, or to the repository secrets on GitHub.')
  }

  getColors(options.colors)

  const channel = dryRun ? null : await getInstagramChannel(apiKey)

  for (const update of updates) {
    const { caption, altText, image, filename } = await createContent(update, getColors(options.colors))

    if (dryRun) {
      console.log(`Generated ${update.datetime}: ${update.title}`)
      continue
    }

    const imageId = await uploadImage(apiKey, channel.organizationId, filename, image)
    const bufferPostId = await createDraft(apiKey, channel.id, caption, { id: imageId, altText })

    posts.push({ datetime: update.datetime, title: update.title, bufferPostId })
    writeFileSync(POSTS_FILE, JSON.stringify(posts, null, 2) + '\n')
    console.log(`Created a draft of ${update.datetime}: ${update.title}`)
  }
}

main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
