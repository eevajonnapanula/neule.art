const { getRiddari, getFourColorRiddari } = require('./helpers/getShirt')
const { getRandomColors } = require('./helpers/getRandomColors')
const { parseColors, parseAllColors } = require('./helpers/getAvailableColors')
const { adjustColor } = require('./helpers/adjustColor')
const { getStoreSummary } = require('./helpers/getStoreSummary')
const { getStoreUpdates } = require('./helpers/getStoreUpdates')
const { getAlternates } = require('./helpers/getAlternates')
const { getStructuredData } = require('./helpers/getStructuredData')
const yarnColors = require('./_data/yarnColors.json')
const translations = require('./_data/translations.json')
const stock = require('./_data/stock.json')
const stockChanges = require('./_data/stockChanges.json')

module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy('img')
  eleventyConfig.addPassthroughCopy('favicon.ico')
  eleventyConfig.addPassthroughCopy('css')

  eleventyConfig.addPassthroughCopy('js')

  eleventyConfig.addShortcode('adjustColor', function (colorCode) {
    return adjustColor(colorCode)
  })

  eleventyConfig.addShortcode('riddari', function (a, b, c, d) {
    return getFourColorRiddari(a, b, c, d)
  })

  eleventyConfig.addShortcode(
    'riddariMultiple',
    function (
      main,
      sleevePrimary,
      sleeveSecondary,
      yoke1,
      yoke2,
      yoke3,
      yoke4,
      yoke5,
      yoke6,
      yoke7,
      yoke8,
      yoke9,
      yoke10,
      yoke11,
      yoke12
    ) {
      return getRiddari(
        main,
        sleevePrimary,
        sleeveSecondary,
        yoke1,
        yoke2,
        yoke3,
        yoke4,
        yoke5,
        yoke6,
        yoke7,
        yoke8,
        yoke9,
        yoke10,
        yoke11,
        yoke12
      )
    }
  )

  eleventyConfig.addShortcode('colorSelect', function (name, id, label) {
    const sortedColors = yarnColors.sort((a, b) => {
      const aValue = a.value.toUpperCase()
      const bValue = b.value.toUpperCase()
      if (aValue === bValue) {
        return 0
      }

      return aValue < bValue ? -1 : 1
    })

    return `
      <div class="color-picker">
        <label id="${id}-label" for="${id}">${label}:</label>
        <select id="${id}" name="${name}">
          ${sortedColors.map(item => `<option value="${item.colorValue}">${item.value} (${item.code})</option>`).join('')}
        </select>
      </div>`
  })

  eleventyConfig.addShortcode('randomColorsLink', function (locale) {
    const colorsArr = getRandomColors(yarnColors, [])
    const colors = `?a=${colorsArr[0].colorValue}&b=${colorsArr[1].colorValue}&c=${colorsArr[2].colorValue}&d=${colorsArr[3].colorValue}`
    return `
    <div class="cta-link">
        <a id="cta-link" data-umami-event="Random colors link" data-umami-event-type="simple" data-umami-event-language="${locale}" href="/${locale}/patterns/sweaters/simple/${colors}">
            ${translations[locale].randomColors} 
        </a>
    </div>`
  })

  eleventyConfig.addShortcode('randomColorsLinkSweaterMulticolor', function (locale) {
    const colorsArr = getRandomColors(yarnColors, [], 15)
    const keys = [
      'main',
      'sleevePrimary',
      'sleeveSecondary',
      'yoke1',
      'yoke2',
      'yoke3',
      'yoke4',
      'yoke5',
      'yoke6',
      'yoke7',
      'yoke8',
      'yoke9',
      'yoke10',
      'yoke11',
      'yoke12'
    ]
    const colors = `?${keys.map((key, index) => `${key}=${colorsArr[index].colorValue}`).join('&')}`
    return `
    <div class="cta-link">
        <a id="cta-link" data-umami-event="Random colors link" data-umami-event-type="multicolor" data-umami-event-language="${locale}" href="/${locale}/patterns/sweaters/multicolor/${colors}">
            ${translations[locale].randomColors}
        </a>
    </div>`
  })

  eleventyConfig.addShortcode('colorAvailability', function (locale) {
    return parseColors(yarnColors, locale)
  })

  eleventyConfig.addShortcode('storeSummary', function (locale) {
    return getStoreSummary(locale)
  })

  eleventyConfig.addShortcode('allColorAvailability', function (locale) {
    return parseAllColors(yarnColors, locale)
  })

  eleventyConfig.addShortcode('storeUpdates', function (locale) {
    return getStoreUpdates(locale)
  })

  eleventyConfig.addShortcode('breadcrumbs', function (breadcrumbsObj, locale, query) {
    const queryString = query ? `colors/${getQueryString(query)}` : ''

    return `
    <nav aria-label="${translations[locale].breadcrumbs}">
      <ol class="breadcrumbs">
        ${
          breadcrumbsObj
            ? breadcrumbsObj
                .map(
                  obj =>
                    `<li><a href="${obj.url}${obj.serverless ? queryString : ''}" ${
                      obj.current ? 'aria-current="page"' : ''
                    }>${obj.title}</a></li>`
                )
                .join('')
            : ''
        }
      </ol>
    </nav>
    `
  })

  function getQueryString(query) {
    const queryString = Object.entries(query)
      .map(item => `${item[0]}=${item[1]}`)
      .join('&')

    return `?${queryString}`
  }

  eleventyConfig.addShortcode('update', function (update) {
    const [year, month, day] = update.datetime.split('-')

    return `<h3><time datetime="${update.datetime}">${day}.${month}.${year}</time> - ${update.title}</h3>

    <ul>
      ${update.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    `
  })

  eleventyConfig.addFilter('getNewestUpdate', function (updates) {
    return updates[0]
  })

  eleventyConfig.addFilter('alternates', getAlternates)

  eleventyConfig.addFilter('socialTitle', function (title) {
    const pageTitle = (title || '').replace(/\s*-\s*$/, '').trim()
    return pageTitle === 'Neule.art' ? '' : pageTitle
  })

  eleventyConfig.addFilter('structuredData', getStructuredData)

  eleventyConfig.addFilter('breadcrumbTitle', function (pages, url) {
    return pages.find(page => page.url === url).data.breadcrumbs.find(breadcrumb => breadcrumb.current).title
  })

  eleventyConfig.addFilter('toISOString', function (value) {
    const date = value ? new Date(value) : new Date()
    return new Date(date).toISOString()
  })

  eleventyConfig.addShortcode('stock', function () {
    const res = yarnColors.map(yarnColor => {
      const yarnAvailability = stock.stock.find(stockItem => stockItem.code == yarnColor.code).availability
      const availability = Object.entries(yarnAvailability)
        .flatMap(([key, value]) => (value ? key : undefined))
        .filter(item => item != undefined)
      return {
        ...yarnColor,
        availability
      }
    })
    return JSON.stringify({
      updated: stock.updated,
      stock: res
    })
  })

  eleventyConfig.addShortcode('riddariInfo', function (locale) {
    return translations[locale].riddariInfo
  })

  eleventyConfig.addShortcode('highlightToggle', function (locale) {
    return `
      <div class="highlight-toggle">
        <input type="checkbox" role="switch" id="show-highlights" aria-describedby="show-highlights-hint" />
        <label for="show-highlights">${translations[locale].showHighlights}</label>
        <p id="show-highlights-hint">${translations[locale].showHighlightsHint}</p>
      </div>`
  })

  eleventyConfig.addShortcode('shareButtons', function (locale) {
    const { shareLink, copied, failed } = translations[locale].share
    return `
      <div class="share" hidden>
        <button type="button" class="secondary" id="copy-link" data-copied="${copied}" data-failed="${failed}">${shareLink}</button>
        <p id="share-status" role="status"></p>
      </div>`
  })

  eleventyConfig.addShortcode('stockChanges', function () {
    return JSON.stringify(stockChanges)
  })

  eleventyConfig.addNunjucksFilter('absoluteUrl', function (url, base) {
    try {
      return new URL(url, base).toString()
    } catch (e) {
      console.error('Failing to convert absolute url, returning url. Error: ' + e)
      return url
    }
  })

  return {
    templateFormats: ['md', 'njk', 'html', 'liquid'],
    markdownTemplateEngine: 'njk',
    htmlTemplateEngine: 'njk',
    pathPrefix: '/',
    dir: {
      input: '.',
      includes: '_includes',
      data: '_data',
      output: '_site'
    }
  }
}
