const { format } = require('date-fns')
const data = require('../_data/stock.json')
const shops = require('../_data/yarnStores.json')
const translations = require('../_data/translations.json')

const getStoreUpdates = locale => {
  const timezone = format(new Date(data.updated), 'OOOO')

  const stores = shops.stores
    .map(store => {
      const updated = data.updatedByStore?.[store] ?? data.updated
      const time = format(new Date(updated), 'dd.MM.yyyy HH:mm')

      return `<li>${shops[store].name}: <time datetime="${updated}">${time}</time></li>`
    })
    .join('')

  return `
    <p>${translations[locale].storeUpdates} (${timezone}):</p>
    <ul class="store-updates">${stores}</ul>`
}

module.exports = {
  getStoreUpdates
}
