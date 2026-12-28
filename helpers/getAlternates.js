const LOCALES = ['en', 'fi', 'no']
const DEFAULT_LOCALE = 'en'

const getAlternates = (pages, url) => {
  const match = (url || '').match(/^\/([a-z]{2})(\/.*)$/)
  if (!match || !LOCALES.includes(match[1])) return []

  const urls = new Set(pages.map(page => page.url))
  const alternates = LOCALES.map(locale => ({ hreflang: locale, url: `/${locale}${match[2]}` })).filter(alternate =>
    urls.has(alternate.url)
  )
  const fallback = alternates.find(alternate => alternate.hreflang === DEFAULT_LOCALE)

  return fallback ? [...alternates, { hreflang: 'x-default', url: fallback.url }] : alternates
}

module.exports = { getAlternates }
