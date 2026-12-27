const data = require('../_data/stock.json')
const shops = require('../_data/yarnStores.json')
const translations = require('../_data/translations.json')
const yarnColors = require('../_data/yarnColors.json')

const getStoreName = (store, locale) => {
  const { name, country } = shops[store]
  return country === 'FIN' ? name : `${name} (${translations[locale].countries[country]})`
}

const isAvailable = (code, store) => data.stock.find(item => item.code === code)?.availability[store]

const getStoreSummary = locale => {
  const stores = shops.stores.map(store => ({
    name: getStoreName(store, locale),
    unavailable: yarnColors
      .filter(({ code }) => !isAvailable(code, store))
      .map(({ value, code, colorValue }) => ({ value: colorValue, label: `${value} (${code})` }))
  }))

  return `
    <div id="store-summary" class="store-summary"></div>
    <script type="application/json" id="store-summary-data">${JSON.stringify({
      texts: translations[locale].storeSummary,
      stores
    })}</script>`
}

module.exports = {
  getStoreSummary
}
