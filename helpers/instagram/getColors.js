const { getRandomColors } = require('../getRandomColors')
const yarnColors = require('../../_data/yarnColors.json')

const NUM_OF_COLORS = 4

const parseColors = input => {
  const names = input.split(',').map(name => name.trim().toLowerCase())

  if (names.length !== NUM_OF_COLORS) {
    throw new Error(`Expected ${NUM_OF_COLORS} colors separated by commas, got ${names.length}: ${input}`)
  }

  return names.map(name => {
    const color = yarnColors.find(({ value, code }) => value.toLowerCase() === name || code === name)

    if (!color) {
      const options = yarnColors.map(({ value, code }) => `${value} (${code})`).join(', ')
      throw new Error(`Unknown color "${name}". Available colors: ${options}`)
    }

    return color
  })
}

// Random colors, if none are given
const getColors = input => (input?.trim() ? parseColors(input) : getRandomColors(yarnColors, [], NUM_OF_COLORS))

module.exports = {
  getColors
}
