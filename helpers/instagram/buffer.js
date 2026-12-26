const API_URL = 'https://api.buffer.com'
const UPLOAD_URL = 'https://uploads.buffer.com/uploads'

const request = async (apiKey, query, variables = {}) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({ query, variables })
  })

  const body = await response.text()

  if (!response.ok) {
    throw new Error(`Buffer API responded with ${response.status}: ${body}`)
  }

  const { data, errors } = JSON.parse(body)

  if (errors?.length) {
    throw new Error(`Buffer API error: ${errors.map(error => error.message).join(', ')}`)
  }

  return data
}

const getInstagramChannel = async apiKey => {
  const { account } = await request(apiKey, 'query { account { organizations { id } } }')
  const channels = []

  for (const { id } of account.organizations) {
    const data = await request(
      apiKey,
      `query GetChannels($input: ChannelsInput!) {
        channels(input: $input) { id name service isDisconnected isLocked }
      }`,
      { input: { organizationId: id } }
    )
    channels.push(
      ...data.channels
        .filter(channel => channel.service === 'instagram')
        .map(channel => ({ ...channel, organizationId: id }))
    )
  }

  if (channels.length !== 1) {
    throw new Error(`Expected one Instagram channel in Buffer, found ${channels.length}`)
  }

  const [channel] = channels

  if (channel.isDisconnected || channel.isLocked) {
    throw new Error(`Instagram channel ${channel.name} is disconnected or locked in Buffer`)
  }

  return channel
}

const uploadImage = async (apiKey, organizationId, filename, image) => {
  const encode = value => Buffer.from(value).toString('base64')

  const response = await fetch(UPLOAD_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Tus-Resumable': '1.0.0',
      'Content-Type': 'application/offset+octet-stream',
      'Upload-Length': String(image.length),
      'Upload-Metadata': `filename ${encode(filename)},organizationId ${encode(organizationId)}`
    },
    body: image
  })

  if (!response.ok) {
    throw new Error(`Uploading ${filename} to Buffer failed with ${response.status}: ${await response.text()}`)
  }

  const { id } = await response.json()
  return id
}

const createDraft = async (apiKey, channelId, text, { id, altText }) => {
  const { createPost } = await request(
    apiKey,
    `mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess { post { id } }
        ... on MutationError { message }
      }
    }`,
    {
      input: {
        text,
        channelId,
        schedulingType: 'automatic',
        mode: 'addToQueue',
        saveToDraft: true,
        assets: [{ image: { id, metadata: { altText } } }],
        metadata: { instagram: { type: 'post', shouldShareToFeed: true } }
      }
    }
  )

  if (!createPost.post) {
    throw new Error(`Buffer did not create the draft: ${createPost.message}`)
  }

  return createPost.post.id
}

module.exports = {
  getInstagramChannel,
  uploadImage,
  createDraft
}
