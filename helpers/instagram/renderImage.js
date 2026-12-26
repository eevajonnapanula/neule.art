const { readFileSync } = require('node:fs')

const { getFourColorRiddari } = require('../getShirt')

const WIDTH = 1080
const HEIGHT = 1350
const MIN_TITLE_SIZE = 32

const getFontFace = () => {
  const path = require.resolve('@fontsource/roboto/files/roboto-latin-700-normal.woff2')
  const font = readFileSync(path).toString('base64')

  return `@font-face {
        font-family: Roboto;
        font-weight: 700;
        src: url(data:font/woff2;base64,${font}) format('woff2');
      }`
}

const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const getPage = ({ title }, colors) => `<!DOCTYPE html>
<html lang="fi">
  <head>
    <meta charset="utf-8" />
    <style>
      ${getFontFace()}

      * {
        box-sizing: border-box;
        margin: 0;
      }

      body {
        width: ${WIDTH}px;
        height: ${HEIGHT}px;
        position: relative;
        overflow: hidden;
        background: #efe9f4;
        color: #000000;
        font-family: Roboto, sans-serif;
      }

      .logo {
        position: absolute;
        top: 347px;
        left: 546px;
        transform: translateX(-50%);
        padding: 0;
        font-size: 96px;
        font-weight: 700;
        line-height: 112px;
        background: linear-gradient(#dc7633, #dc7633) 0 84px / 100% 16px no-repeat;
      }

      .title {
        position: absolute;
        top: 555px;
        left: 77px;
        width: 500px;
        height: 500px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        font-size: 48px;
        font-weight: 700;
        line-height: 1.167;
      }

      .shirt {
        position: absolute;
        top: 555px;
        left: 637px;
        width: 367px;
        height: 448px;
      }
    </style>
  </head>
  <body>
    <div class="logo">Neule.art</div>
    <div class="title"><p>${escapeHtml(title)}</p></div>
    ${getFourColorRiddari(...colors.map(color => `#${color.colorValue}`))}
  </body>
</html>`

const fitTitle = minSize => {
  const title = document.querySelector('.title')
  const text = title.firstElementChild
  let size = parseFloat(getComputedStyle(title).fontSize)

  const fits = () => text.offsetHeight <= title.clientHeight && text.scrollWidth <= title.clientWidth

  while (!fits() && size > minSize) {
    size -= 1
    title.style.fontSize = `${size}px`
  }

  return fits()
}

const renderImage = async (update, colors) => {
  // puppeteer-core is an ES module
  const { default: puppeteer } = await import('puppeteer-core')
  const browser = await puppeteer.launch({
    channel: 'chrome',
    // Chrome's sandbox isn't reliably available in CI, and only our own content is rendered
    args: process.env.CI ? ['--no-sandbox'] : []
  })

  try {
    const page = await browser.newPage()
    await page.setViewport({ width: WIDTH, height: HEIGHT })
    await page.setContent(getPage(update, colors))
    await page.evaluate(() => document.fonts.ready.then(() => true))

    if (!(await page.evaluate(fitTitle, MIN_TITLE_SIZE))) {
      throw new Error(`The title "${update.title}" does not fit in the picture`)
    }

    return Buffer.from(await page.screenshot({ type: 'jpeg', quality: 95 }))
  } finally {
    await browser.close()
  }
}

module.exports = {
  renderImage
}
