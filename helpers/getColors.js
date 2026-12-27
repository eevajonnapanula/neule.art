const { default: axios } = require('axios')
const fetch = require('node-fetch')
const cheerio = require('cheerio')
const fs = require('fs')
const prevStock = require('../_data/stock.json')
const colors = require('../_data/yarnColors.json')
const yarnStores = require('../_data/yarnStores.json')

const colorCodes = colors.map(color => color.code)

const timeout = 30000
const maxAttempts = 3
const retryDelay = 10000

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

const isTemporaryError = error => !error.response || error.response.status >= 500

const withRetries = async (url, request, attempt = 1) => {
  try {
    return await request()
  } catch (error) {
    if (attempt >= maxAttempts || !isTemporaryError(error)) throw error
    console.warn(`Attempt ${attempt} for ${url} failed, trying again: ${error.message}`)
    await wait(retryDelay)
    return withRetries(url, request, attempt + 1)
  }
}

const axiosWithHeaders = url =>
  withRetries(url, () => axios.get(url, { headers: { 'Accept-Encoding': 'gzip,deflate,compress' }, timeout }))

// Use node-fetch for stores that for some reason don't work with axios
const fetchText = url =>
  withRetries(url, async () => {
    const response = await fetch(url, { timeout })
    if (!response.ok) {
      throw Object.assign(new Error(`Request failed with status code ${response.status}`), { response })
    }
    return response.text()
  })

const getColorsSnurre = () => {
  return axiosWithHeaders('https://www.snurre.fi/products/istex-lettlopi?variant=37574035669144').then(data => {
    const $ = cheerio.load(data.data)
    const variantsJson = $('variant-picker script[type="application/json"]').first().text()
    if (!variantsJson) throw new Error('no variant data found on the page')

    const stock = JSON.parse(variantsJson).variants.map(variant => {
      return { available: variant.available, title: variant.title, code: variant.title.slice(0, 4) }
    })

    return stock
  })
}

const getColorsTitityy = async () => {
  const data = await fetchText('https://titityy.fi/fi/product/istex-lettlopi/10037')

  const $ = cheerio.load(data)
  const productJsonString = $('#app').attr('data-page')
  
  const yarns = JSON.parse(productJsonString).props.variationOptions.map(yarn => {
    return {
      name: yarn.variation_name,
      availability: yarn.isBuyable
    }
  })

  const stock = yarns.map(item => {
    return {
      code: item.name.slice(0, 4),
      available: item.availability,
      title: item.name.slice(5)
    }
  })

  return stock
}

const getColorsLankapuutarha = () => {
  return axiosWithHeaders('https://lankapuutarha.fi/collections/istex-villalangat/products/istex-lettlopi').then(
    data => {
      const $ = cheerio.load(data.data)

      // The structured product data lists every color with its availability
      const product = $('script[type="application/ld+json"]')
        .toArray()
        .map(val => JSON.parse($(val).text()))
        .find(item => item['@type'] === 'ProductGroup')

      if (!product) return []

      return product.hasVariant
        .map(variant => {
          // Names are like "Lettlopi - Musta (0059)", sometimes without the parentheses
          const code = variant.name.match(/\d{4}/)

          return {
            title: variant.name.replace('Lettlopi - ', '').replace(/\(?\d{4}\)?/, '').trim(),
            code: code && code[0],
            available: variant.offers.availability.endsWith('/InStock')
          }
        })
        .filter(item => item.code)
    }
  )
}

const getColorsLankakaisa = () => {
  return axiosWithHeaders('https://www.lanka-kaisa.fi/product/31/lettlopi-50g').then(data => {
    const $ = cheerio.load(data.data)

    const json = $('.ListProductInfo')
      .toArray()
      .map(val => {
        const value = $(val)
        const title = value.find('.ListProductName').text().trim()
        const titleText = title.match(/(\D)/g)
        const availability = value.find('dt.StorageInfo').text().trim()
        const quantity = parseInt(value.find('dd.StorageInfo').text(), 10)
        const code = title.match(/\d{5}/)

        return {
          title: titleText && titleText.join('').replaceAll(',', '').replace('€', '').trim(),
          code: code && code[0].slice(1),
          available: availability.includes('Varastossa') && quantity !== 0
        }
      })
      .filter(item => item.code)

    return json
  })
}

const getColorsPaapo = () => {
  return axiosWithHeaders('https://paapo.fi/p37677/istex-lettlopi').then(data => {
    const $ = cheerio.load(data.data)

    const json = $('.select_option')
      .toArray()
      .map(val => {
        const value = $(val)
        const available = !value.hasClass("ddownlistitem_disabled")
        const name = value.find('.property_value_caption').text()
        const code = name.slice(0, 4)
        const title = name.slice(5)
        return {
          title,
          available,
          code
        }
      })

    return json
  })
}

const getColorsPiipashop = async () => {
  const data = await fetchText('https://piipashop.fi/category/91/lettlopi-50-g')

  const $ = cheerio.load(data)

  const json = $('.ProductList')
    .children()
    .toArray()
    .map(val => {
      const available = val.attribs.class.includes('Available')
      const title = $(val).find('a').text().split(',')[1].trim()
      const code = title.match(/\d{4}/)[0]

      return {
        title: title.match(/(\D)/g).join('').trim(),
        available,
        code
      }
    })

  return json
}

const getColorsSomikki = async () => {
  return axiosWithHeaders('https://www.somikki.fi/tuote/istex-lettlopi').then(data => {
    const $ = cheerio.load(data.data)

    const json = $('.product-variant .radio label')
      .toArray()
      .map(val =>
        val.children[0].data
          .trim()
          .split('\n')
          .map(item => item.trim())
          .filter(item => item.length)
      )
      .map(val => {
        return {
          title: val[0],
          code: val[0].slice(0, 4),
          available: val[1] != '(Loppu)'
        }
      })

    return json
  })
}

const getColorsDenLykkeligeSau = async () => {
  return axiosWithHeaders('https://denlykkeligesau.no/products/lettlopi-white-0051').then(data => {
    const $ = cheerio.load(data.data)

    const quantities = {}
    $('[data-stock-attribute]')
      .toArray()
      .forEach(val => {
        const variantId = $(val).attr('data-stock-attribute').split('-')[1]
        quantities[variantId] = Number($(val).attr('data-quantity-in-stock'))
      })

    return $('#add2cart option')
      .toArray()
      .map(val => {
        const text = $(val).text().trim()
        const code = text.match(/\d{4}$/)

        return {
          title: text.slice(0, -4).trim(),
          code: code && code[0],
          available: quantities[$(val).attr('value')] > 0
        }
      })
      .filter(item => item.code)
  })
}

const compareChanges = (prev, curr) => {
  const changes = []
  Object.keys(prev.availability).forEach(key => {
    if (prev.availability[key] !== curr.availability[key]) {
      changes.push({
        code: prev.code,
        store: key,
        date: new Date(),
        change: curr.availability[key] ? 'added' : 'deleted'
      })
    }
  })
  return changes.length ? changes : undefined
}

const findOrEmpty = (arr, code) => {
  return arr.find(item => item.code === code) || { title: '', available: false, code }
}

const getPreviousColors = store =>
  prevStock.stock.map(item => ({
    code: item.code,
    title: item.titles[store] || '',
    available: item.availability[store] || false
  }))

// If a store can't be read, keep its previous stock so that one failure doesn't
// break the whole update or make every color look sold out.
const getColorsOrPrevious = async (store, getColors, failedStores) => {
  try {
    const storeColors = await getColors()
    if (!storeColors.length) throw new Error('no colors found on the page')
    return storeColors
  } catch (error) {
    console.warn(`Could not update ${store}, keeping its previous stock: ${error.message}`)
    failedStores.push(store)
    return getPreviousColors(store)
  }
}

const getUpdatedByStore = failedStores => {
  const now = new Date().toISOString()
  return Object.fromEntries(
    yarnStores.stores.map(store => [
      store,
      failedStores.includes(store) ? (prevStock.updatedByStore?.[store] ?? prevStock.updated) : now
    ])
  )
}

const reportFailedStores = failedStores => {
  if (failedStores.length && process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `failed_stores=${failedStores.join(', ')}\n`)
  }
}

const writeStockFile = async () => {
  const failedStores = []
  const titityy = await getColorsOrPrevious('titityy', getColorsTitityy, failedStores)
  const snurre = await getColorsOrPrevious('snurre', getColorsSnurre, failedStores)
  const lankapuutarha = await getColorsOrPrevious('lankapuutarha', getColorsLankapuutarha, failedStores)
  const lankakaisa = await getColorsOrPrevious('lankakaisa', getColorsLankakaisa, failedStores)
  const paapo = await getColorsOrPrevious('paapo', getColorsPaapo, failedStores)
  const piipashop = await getColorsOrPrevious('piipashop', getColorsPiipashop, failedStores)
  const somikki = await getColorsOrPrevious('somikki', getColorsSomikki, failedStores)
  const denlykkeligesau = await getColorsOrPrevious('denlykkeligesau', getColorsDenLykkeligeSau, failedStores)

  const codes = Array.from(
    new Set(
      [
        ...titityy,
        ...snurre,
        ...lankapuutarha,
        ...paapo,
        ...piipashop,
        ...somikki,
        ...denlykkeligesau
      ].map(item => item.code)
    )
  )

  const stock = codes
    .map(code => {
      const snurreStock = findOrEmpty(snurre, code)
      const titityyStock = findOrEmpty(titityy, code)
      const lankapuutarhaStock = findOrEmpty(lankapuutarha, code)
      const lankakaisaStock = findOrEmpty(lankakaisa, code)
      const paapoStock = findOrEmpty(paapo, code)
      const piipashopStock = findOrEmpty(piipashop, code)
      const somikkiStock = findOrEmpty(somikki, code)
      const denlykkeligesauStock = findOrEmpty(denlykkeligesau, code)

      return {
        code,
        availability: {
          snurre: snurreStock.available || false,
          titityy: titityyStock.available || false,
          lankapuutarha: lankapuutarhaStock.available || false,
          lankakaisa: lankakaisaStock.available || false,
          paapo: paapoStock.available || false,
          piipashop: piipashopStock.available || false,
          somikki: somikkiStock.available || false,
          denlykkeligesau: denlykkeligesauStock.available || false
        },
        titles: {
          snurre: snurreStock.title.trim() || '',
          titityy: titityyStock.title.trim() || '',
          lankapuutarha: lankapuutarhaStock.title.trim(),
          lankakaisa: lankakaisaStock.title.trim(),
          paapo: paapoStock.title.trim(),
          piipashop: piipashopStock.title.trim(),
          somikki: somikkiStock.title.trim(),
          denlykkeligesau: denlykkeligesauStock.title.trim()
        }
      }
    })
    .filter(item => colorCodes.includes(item.code))

  const changes = stock
    .flatMap(item => {
      const prev = prevStock.stock.find(prevStockItem => item.code === prevStockItem.code)
      const change = item != null && prev != null ? compareChanges(prev, item) : undefined
      return change
    })
    .filter(Boolean)

  fs.readFile('./_data/stockChanges.json', 'utf8', (err, data) => {
    if (err) {
      console.error(err)
      return
    }
    const prevData = JSON.parse(data)
    const combinedData = [...prevData, ...changes]

    const stringifiedChanges = JSON.stringify(combinedData, null, 2)
    fs.writeFile('./_data/stockChanges.json', stringifiedChanges, err => {
      if (err) throw err
      console.log('Stock changes written to file')
    })
  })

  const updatedByStore = getUpdatedByStore(failedStores)
  const updated = Object.values(updatedByStore).sort().at(-1)
  const stringifiedStock = JSON.stringify({ stock, updated, updatedByStore }, null, 2)

  fs.writeFile('./_data/stock.json', stringifiedStock, err => {
    if (err) throw err
    console.log('Stock update written to file')
  })

  reportFailedStores(failedStores)
}

if (require.main === module) {
  writeStockFile()
}

module.exports = {
  writeStockFile
}
