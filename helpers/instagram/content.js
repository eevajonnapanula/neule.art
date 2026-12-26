const MAX_CAPTION_LENGTH = 2200

const getCaption = ({ title, items }) => {
  const caption = [title, ...items, 'Tsekkaa muutokset: neule.art (linkki myös biossa).', '#NeuleArt #neulonta #Neuloosi #InstaKnit #knitting'].join('\n\n')

  if (caption.length > MAX_CAPTION_LENGTH) {
    throw new Error(`Caption for "${title}" is ${caption.length} characters, the maximum is ${MAX_CAPTION_LENGTH}`)
  }

  return caption
}

const getAltText = ({ title }, colors) => {
  const colorNames = colors.map(color => color.value).join(', ')

  return `${title}. Kuva villapaidasta seuraavilla lankaväreillä (ensimmäisenä pääväri): ${colorNames}.`
}

module.exports = {
  getCaption,
  getAltText
}
