const colorOptions = require('../../_data/colorOptions.json')
const translations = require('../../_data/translations.json')
const { stores } = require('../../_data/yarnStores.json')

const outlinedSections = $paths =>
  [
    ...new Set(
      $paths
        .toArray()
        .filter(isOutlined)
        .map(path => path.dataset.section)
    )
  ].sort()

const isOutlined = path => getComputedStyle(path).stroke !== 'none'

const shouldOutlineOnly = sections => {
  cy.get('.shirt [data-section]').should($paths => {
    expect(outlinedSections($paths)).to.deep.equal([...sections].sort())

    $paths.toArray().forEach(path => {
      const isFaded = Number(getComputedStyle(path).opacity) < 1
      expect(isFaded).to.equal(sections.length > 0 && !isOutlined(path))
    })
  })
}

describe('Sweater Simple', () => {
  beforeEach(() => {
    cy.visit('/fi/patterns/sweaters/simple')
  })

  it('loads with default values', () => {
    cy.get('h1').contains('Valitse värit villapaitaan')
    cy.get('select').should('have.length', 4)
    colorOptions.fourColors.forEach(color => {
      cy.get('label').contains(`${translations.fi.fourColorTexts[color.labelKey]}:`)
      cy.get(`select[id=${color.identifier}]`)
        .then($select => {
          $select.children().find('[selected]')
        })
        .should('have.value', color.defaultColor)
    })
  })

  it('generates random colors', () => {
    cy.get('a').contains('Näytä satunnaiset värit').click()
    cy.url().should('include', '?')

    cy.selectsMatchParams('fourColors')
  })

  it('colors can be changed', () => {
    cy.get('select[name="a"]').select('023F3D')
    cy.get('select[name="b"]').select('EE1313')
    cy.get('select[name="c"]').select('094D6D')
    cy.get('select[name="d"]').select('4A235A')
    cy.get('button').contains('Katso tulos').click()

    cy.get(`select[id="colorA"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', '023F3D')

    cy.get(`select[id="colorB"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', 'EE1313')

    cy.get(`select[id="colorC"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', '094D6D')

    cy.get(`select[id="colorD"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', '4A235A')
  })

  it('has correct values when language is switched', () => {
    cy.visit('/fi/patterns/sweaters/simple/?a=2E6592&b=B3752E&c=703F03&d=FAE5D3')
    cy.get('a').contains('EN').click()
    cy.url().should('include', '/en/patterns/sweaters/simple/?a=2E6592&b=B3752E&c=703F03&d=FAE5D3')
  })

  it('adjusts colors correctly if link contains old color code', () => {
    cy.visit('/fi/patterns/sweaters/simple/?a=FFFFFF&b=B3752E&c=703F03&d=FAE5D3')
    cy.get(`select[id="colorA"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', 'E6E9EF')

    cy.get(`select[id="colorB"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', 'B3752E')
  })

  it('highlights the sections of the focused color picker when highlights are on', () => {
    cy.get('#show-highlights').check()
    const sections = {
      colorA: ['main', 'yoke12'],
      colorB: ['sleevePrimary', 'yoke1', 'yoke2', 'yoke4', 'yoke6', 'yoke8', 'yoke10'],
      colorC: ['sleeveSecondary', 'yoke3', 'yoke7', 'yoke11'],
      colorD: ['yoke5', 'yoke9']
    }

    Object.entries(sections).forEach(([id, expected]) => {
      cy.get(`#${id}`).focus()
      shouldOutlineOnly(expected)
    })

    cy.focused().blur()
    shouldOutlineOnly([])
  })

  it('does not highlight sections by default or after highlights are turned off', () => {
    cy.get('#show-highlights').should('not.be.checked')
    cy.get('#colorD').focus()
    shouldOutlineOnly([])

    cy.get('#show-highlights').check()
    cy.get('#colorD').focus()
    shouldOutlineOnly(['yoke5', 'yoke9'])

    cy.get('#show-highlights').uncheck()
    cy.get('#colorD').focus()
    shouldOutlineOnly([])
  })

  it('remembers the highlight setting when a new page is loaded', () => {
    cy.get('#show-highlights').check()

    cy.get('a').contains('Näytä satunnaiset värit').click()
    cy.url().should('include', '?')
    cy.get('#show-highlights').should('be.checked')
    cy.get('#colorD').focus()
    shouldOutlineOnly(['yoke5', 'yoke9'])

    cy.get('a').contains('EN').click()
    cy.url().should('include', '/en/')
    cy.get('#show-highlights').should('be.checked')

    cy.get('#show-highlights').uncheck()
    cy.reload()
    cy.get('#show-highlights').should('not.be.checked')
  })
})

describe('Sweater Multicolor', () => {
  beforeEach(() => {
    cy.visit('/fi/patterns/sweaters/multicolor')
  })

  it('loads with default values', () => {
    cy.get('h1').contains('Valitse värit villapaitaan')
    cy.get('select').should('have.length', 15)
    colorOptions.multipleColors.forEach(color => {
      cy.get('label').contains(`${translations.fi.multipleColorTexts[color.labelKey]}:`)
      cy.get(`select[id=${color.identifier}]`)
        .then($select => {
          $select.children().find('[selected]')
        })
        .should('have.value', color.defaultColor)
    })
  })

  it('generates random colors', () => {
    cy.get('a').contains('Näytä satunnaiset värit').click()
    cy.url().should('include', '?')

    cy.selectsMatchParams('multipleColors')
  })

  it('has correct values when language is switched', () => {
    cy.visit(
      '/fi/patterns/sweaters/multicolor/?main=ffffff&sleevePrimary=56595F&sleeveSecondary=0B0B45&yoke1=07587E&yoke2=98B1C5&yoke3=037C79&yoke4=943126&yoke5=B9770E&yoke6=2D1901&yoke7=604978&yoke8=9D845F&yoke9=5D6D7E&yoke10=9DDB13&yoke11=EE1313&yoke12=023F3D'
    )
    cy.get('a').contains('EN').click()
    cy.url().should(
      'include',
      '/en/patterns/sweaters/multicolor/?main=ffffff&sleevePrimary=56595F&sleeveSecondary=0B0B45&yoke1=07587E&yoke2=98B1C5&yoke3=037C79&yoke4=943126&yoke5=B9770E&yoke6=2D1901&yoke7=604978&yoke8=9D845F&yoke9=5D6D7E&yoke10=9DDB13&yoke11=EE1313&yoke12=023F3D'
    )
  })

  it('adjusts colors correctly if link contains old color code', () => {
    cy.visit(
      '/fi/patterns/sweaters/multicolor/?main=ffffff&sleevePrimary=56595F&sleeveSecondary=0B0B45&yoke1=07587E&yoke2=98B1C5&yoke3=037C79&yoke4=943126&yoke5=B9770E&yoke6=2D1901&yoke7=604978&yoke8=9D845F&yoke9=5D6D7E&yoke10=9DDB13&yoke11=EE1313&yoke12=023F3D'
    )
    cy.get(`select[id="main-color"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', 'E6E9EF')

    cy.get(`select[id="sleeve-primary"]`)
      .then($select => {
        $select.children().find('[selected]')
      })
      .should('have.value', '56595F')
  })

  it('highlights the section of the focused color picker when highlights are on', () => {
    cy.get('#show-highlights').check()
    colorOptions.multipleColors.forEach(color => {
      cy.get(`#${color.identifier}`).focus()
      shouldOutlineOnly([color.queryKey])
    })

    cy.focused().blur()
    shouldOutlineOnly([])
  })
})

describe('Changing colors without submitting the form', () => {
  const simple = '/en/patterns/sweaters/simple/'
  const multicolor = '/en/patterns/sweaters/multicolor/'

  const toRgb = hex =>
    `rgb(${hex
      .match(/../g)
      .map(part => parseInt(part, 16))
      .join(', ')})`

  const shouldHaveFill = (section, hex) => {
    cy.get(`.shirt [data-section="${section}"]`).each($path => {
      cy.wrap($path).should('have.css', 'fill', toRgb(hex))
    })
  }

  const shouldHaveParam = (key, value) => {
    cy.location('search').should(search => {
      expect(new URLSearchParams(search).get(key)).to.equal(value)
    })
  }

  // Block the real analytics script, and mark the window to notice page reloads
  const visit = (url, umami) => {
    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.visit(url, {
      onBeforeLoad: win => {
        win.notReloaded = true
        if (umami) win.umami = umami
      }
    })
  }

  const shouldNotHaveReloaded = () => cy.window().its('notReloaded').should('equal', true)

  it('updates everything in the simple pattern', () => {
    visit(simple)
    cy.get('#DC7633').should('be.visible')
    cy.get('#colorC').select('EE1313')

    const sections = ['sleeveSecondary', 'yoke3', 'yoke7', 'yoke11']
    sections.forEach(section => shouldHaveFill(section, 'EE1313'))
    shouldHaveFill('main', '000000')
    cy.location('search').should('equal', '?a=000000&b=037C79&c=EE1313&d=AED6F1')
    cy.get('#shirt-visually-hidden-text').should('contain', 'black, lagoon, crimson red, heaven blue')
    cy.get('#EE1313').should('be.visible')
    cy.get('#DC7633').should('not.be.visible')
    cy.get('#switch-locale-fi').should(
      'have.attr',
      'href',
      '/fi/patterns/sweaters/simple/?a=000000&b=037C79&c=EE1313&d=AED6F1'
    )
    shouldNotHaveReloaded()
  })

  it('updates every picker in the multicolor pattern', () => {
    visit(multicolor)
    colorOptions.multipleColors.forEach(color => {
      cy.get(`#${color.identifier}`).select('9DDB13')
      shouldHaveFill(color.queryKey, '9DDB13')
      shouldHaveParam(color.queryKey, '9DDB13')
    })
    cy.get('.yarn-availability-list > li:visible').should('have.length', 1)
    shouldNotHaveReloaded()
  })

  it('keeps a color listed while another picker still uses it', () => {
    visit(`${simple}?a=EE1313&b=EE1313&c=DC7633&d=AED6F1`)
    cy.get('#colorA').select('000000')
    cy.get('#EE1313').should('be.visible')
    cy.get('#colorB').select('000000')
    cy.get('#EE1313').should('not.be.visible')
  })

  it('restores colors with back and forward', () => {
    visit(simple)
    cy.get('#colorA').select('EE1313')
    cy.get('#colorD').select('FEFEFE')

    cy.go('back')
    cy.get('#colorD').should('have.value', 'AED6F1')
    shouldHaveFill('yoke5', 'AED6F1')
    shouldHaveFill('main', 'EE1313')
    shouldHaveParam('d', 'AED6F1')

    cy.go('back')
    cy.location('search').should('be.empty')
    cy.get('#colorA').should('have.value', '000000')
    shouldHaveFill('main', '000000')

    cy.go('forward')
    cy.get('#colorA').should('have.value', 'EE1313')
    shouldHaveFill('main', 'EE1313')
    shouldNotHaveReloaded()
  })

  it('treats quick changes to one picker as one change', () => {
    const track = cy.stub()
    visit(simple, { track })
    cy.clock()
    cy.get('#colorA').select('EE1313')
    cy.get('#colorA').select('FEFEFE')
    cy.get('#colorA').select('2E6592')
    cy.wrap(track).should('not.have.been.called')
    cy.tick(1000)
    cy.wrap(track).should('have.been.calledOnceWithExactly', 'Color changed', {
      type: 'simple',
      language: 'en',
      picker: 'a',
      color: '2E6592'
    })

    cy.get('#colorA').select('890808')
    cy.go('back')
    cy.get('#colorA').should('have.value', '2E6592')
    cy.go('back')
    cy.get('#colorA').should('have.value', '000000')
    shouldNotHaveReloaded()
  })

  it('keeps the highlight after a color is picked when highlights are on', () => {
    visit(simple)
    cy.get('#show-highlights').check()
    cy.get('#colorD').select('EE1313')
    shouldOutlineOnly(['yoke5', 'yoke9'])

    cy.get('#colorA').focus()
    shouldOutlineOnly(['main', 'yoke12'])
  })

  it('uses the default for an unknown color in the URL', () => {
    visit(`${simple}?a=nonsense&b=EE1313`)
    cy.get('#colorA').should('have.value', '000000')
    shouldHaveFill('main', '000000')
    shouldHaveFill('yoke1', 'EE1313')
  })
})

describe('Store updates', () => {
  ;['simple', 'multicolor'].forEach(pattern => {
    it(`shows when each store was last fetched in the ${pattern} pattern`, () => {
      cy.visit(`/fi/patterns/sweaters/${pattern}`)
      cy.get('.store-updates > li').should('have.length', stores.length)
      cy.get('.store-updates > li > time[datetime]').should('have.length', stores.length)
    })
  })
})
