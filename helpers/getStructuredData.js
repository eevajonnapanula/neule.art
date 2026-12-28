const getPerson = ({ name, url }) => ({ '@type': 'Person', name, url })

const getWebSite = ({ creator }, baseURL) => ({
  '@type': 'WebSite',
  name: 'Neule.art',
  url: new URL('/', baseURL).toString(),
  creator: getPerson(creator)
})

const getWebApplication = ({ name, url, description, language, creator }) => ({
  '@type': 'WebApplication',
  name,
  url,
  description,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any',
  inLanguage: language,
  isAccessibleForFree: true,
  creator: getPerson(creator)
})

const getBreadcrumbList = (breadcrumbs, baseURL) => ({
  '@type': 'BreadcrumbList',
  itemListElement: breadcrumbs.map(({ title, url }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: title,
    ...(index < breadcrumbs.length - 1 && { item: new URL(url, baseURL).toString() })
  }))
})

const getStructuredData = ({ webSite, webApplication, breadcrumbs, baseURL, ...page }) => {
  const graph = [
    ...(webSite ? [getWebSite(page, baseURL)] : []),
    ...(webApplication ? [getWebApplication(page)] : []),
    ...(breadcrumbs?.length ? [getBreadcrumbList(breadcrumbs, baseURL)] : [])
  ]
  if (!graph.length) return ''

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

module.exports = { getStructuredData }
