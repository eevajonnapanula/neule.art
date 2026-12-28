const locales = ['en', 'fi', 'no']
const pickers = locales.flatMap(locale => ['simple', 'multicolor'].map(type => `/${locale}/patterns/sweaters/${type}/`))
const yarnPages = locales.map(locale => `/${locale}/yarns/lettlopi/`)
const homepages = locales.map(locale => `/${locale}/`)
const pagesWithout = [...locales.map(locale => `/${locale}/about/`), '/404.html']

const getPage = path =>
  cy.request(path).then(({ body }) => {
    const page = new DOMParser().parseFromString(body, 'text/html')
    const scripts = [...page.querySelectorAll('script[type="application/ld+json"]')]
    return { page, graphs: scripts.map(script => JSON.parse(script.textContent)['@graph']) }
  })

describe('Structured data', () => {
  ;[...pickers, ...yarnPages].forEach(path => {
    it(`matches the page on ${path}`, () => {
      getPage(path).then(({ page, graphs }) => {
        expect(graphs).to.have.length(1)
        const find = type => graphs[0].find(item => item['@type'] === type)

        const links = [...page.querySelectorAll('.breadcrumbs a')]
        expect(find('BreadcrumbList').itemListElement).to.deep.equal(
          links.map((link, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: link.textContent,
            ...(index < links.length - 1 && { item: `https://neule.art${link.getAttribute('href')}` })
          }))
        )

        const app = find('WebApplication')
        expect(Boolean(app)).to.equal(pickers.includes(path))
        if (!app) return
        expect(app.url).to.equal(page.querySelector('link[rel="canonical"]').getAttribute('href'))
        expect(`${app.name} - Neule.art`).to.equal(page.title)
        expect(app.description).to.equal(page.querySelector('meta[name="description"]').content)
        expect(app.inLanguage).to.equal(page.documentElement.lang)
      })
    })
  })

  homepages.forEach(path => {
    it(`describes the site on ${path}`, () => {
      getPage(path).then(({ graphs }) => {
        expect(graphs).to.deep.equal([
          [
            {
              '@type': 'WebSite',
              name: 'Neule.art',
              url: 'https://neule.art/',
              creator: { '@type': 'Person', name: 'Eevis Panula', url: 'https://eevis.codes' }
            }
          ]
        ])
      })
    })
  })

  it('is left out of other pages', () => {
    pagesWithout.forEach(path => getPage(path).then(({ graphs }) => expect(graphs, path).to.have.length(0)))
  })
})
