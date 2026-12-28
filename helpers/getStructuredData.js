const getWebApplication = ({ name, url, description, language, creator }) => ({
  '@type': 'WebApplication',
  name,
  url,
  description,
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any',
  inLanguage: language,
  isAccessibleForFree: true,
  creator: { '@type': 'Person', name: creator.name, url: creator.url }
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

const getStructuredData = ({ webApplication, breadcrumbs, baseURL, ...page }) => {
  const graph = [
    ...(webApplication ? [getWebApplication(page)] : []),
    ...(breadcrumbs?.length ? [getBreadcrumbList(breadcrumbs, baseURL)] : [])
  ]
  if (!graph.length) return ''

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

module.exports = { getStructuredData }
