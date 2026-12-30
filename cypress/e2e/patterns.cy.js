const colorOptions = require('../../_data/colorOptions.json')
const translations = require('../../_data/translations.json')
const yarnStores = require('../../_data/yarnStores.json')
const yarnColors = require('../../_data/yarnColors.json')
const { stock } = require('../../_data/stock.json')

const { stores } = yarnStores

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
    cy.get('h1').contains('Valitse värit kaarrokeneuleeseen')
    cy.get('[role="combobox"]').should('have.length', 4)
    colorOptions.fourColors.forEach(color => {
      cy.get('.color-picker > label').contains(`${translations.fi.fourColorTexts[color.labelKey]}:`)
      cy.shouldHaveColor(color.identifier, color.defaultColor)
    })
  })

  it('generates random colors', () => {
    cy.get('a').contains('Näytä satunnaiset värit').click()
    cy.url().should('include', '?')

    cy.selectsMatchParams('fourColors')
  })

  it('colors can be changed', () => {
    cy.pickColor('colorA', '023F3D')
    cy.pickColor('colorB', 'EE1313')
    cy.pickColor('colorC', '094D6D')
    cy.pickColor('colorD', '4A235A')

    cy.shouldHaveColor('colorA', '023F3D')

    cy.shouldHaveColor('colorB', 'EE1313')

    cy.shouldHaveColor('colorC', '094D6D')

    cy.shouldHaveColor('colorD', '4A235A')
  })

  it('has correct values when language is switched', () => {
    cy.visit('/fi/patterns/sweaters/simple/?a=2E6592&b=B3752E&c=703F03&d=FAE5D3')
    cy.get('a').contains('EN').click()
    cy.url().should('include', '/en/patterns/sweaters/simple/?a=2E6592&b=B3752E&c=703F03&d=FAE5D3')
  })

  it('adjusts colors correctly if link contains old color code', () => {
    cy.visit('/fi/patterns/sweaters/simple/?a=FFFFFF&b=B3752E&c=703F03&d=FAE5D3')
    cy.shouldHaveColor('colorA', 'E6E9EF')

    cy.shouldHaveColor('colorB', 'B3752E')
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

  it('explains how the highlight toggle works', () => {
    const hint = translations.fi.showHighlightsHint

    cy.get('#show-highlights').should('have.attr', 'aria-describedby', 'show-highlights-hint')
    cy.get('#show-highlights-hint').scrollIntoView().should('be.visible').and('have.text', hint)

    cy.get('#show-highlights').check()
    cy.get('#show-highlights-hint').scrollIntoView().should('be.visible').and('have.text', hint)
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
    cy.get('h1').contains('Valitse värit kaarrokeneuleeseen')
    cy.get('[role="combobox"]').should('have.length', 15)
    colorOptions.multipleColors.forEach(color => {
      cy.get('.color-picker > label').contains(`${translations.fi.multipleColorTexts[color.labelKey]}:`)
      cy.shouldHaveColor(color.identifier, color.defaultColor)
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
    cy.shouldHaveColor('main-color', 'E6E9EF')

    cy.shouldHaveColor('sleeve-primary', '56595F')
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
  const visit = url => {
    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.visit(url, {
      onBeforeLoad: win => {
        win.notReloaded = true
      }
    })
  }

  const shouldNotHaveReloaded = () => cy.window().its('notReloaded').should('equal', true)

  it('updates everything in the simple pattern', () => {
    visit(simple)
    cy.get('#DC7633').should('be.visible')
    cy.pickColor('colorC', 'EE1313')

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
      cy.pickColor(color.identifier, '9DDB13')
      shouldHaveFill(color.queryKey, '9DDB13')
      shouldHaveParam(color.queryKey, '9DDB13')
    })
    cy.get('.yarn-availability-list > li:visible').should('have.length', 1)
    shouldNotHaveReloaded()
  })

  it('keeps a color listed while another picker still uses it', () => {
    visit(`${simple}?a=EE1313&b=EE1313&c=DC7633&d=AED6F1`)
    cy.pickColor('colorA', '000000')
    cy.get('#EE1313').should('be.visible')
    cy.pickColor('colorB', '000000')
    cy.get('#EE1313').should('not.be.visible')
  })

  it('restores colors with back and forward', () => {
    visit(simple)
    cy.pickColor('colorA', 'EE1313')
    cy.pickColor('colorD', 'FEFEFE')

    cy.go('back')
    cy.shouldHaveColor('colorD', 'AED6F1')
    shouldHaveFill('yoke5', 'AED6F1')
    shouldHaveFill('main', 'EE1313')
    shouldHaveParam('d', 'AED6F1')

    cy.go('back')
    cy.location('search').should('be.empty')
    cy.shouldHaveColor('colorA', '000000')
    shouldHaveFill('main', '000000')

    cy.go('forward')
    cy.shouldHaveColor('colorA', 'EE1313')
    shouldHaveFill('main', 'EE1313')
    shouldNotHaveReloaded()
  })

  it('treats quick changes to one picker as one change', () => {
    visit(simple)
    cy.clock()
    cy.pickColor('colorA', 'EE1313')
    cy.pickColor('colorA', 'FEFEFE')
    cy.pickColor('colorA', '2E6592')
    cy.tick(1000)

    cy.pickColor('colorA', '890808')
    cy.go('back')
    cy.shouldHaveColor('colorA', '2E6592')
    cy.go('back')
    cy.shouldHaveColor('colorA', '000000')
    shouldNotHaveReloaded()
  })

  it('keeps the highlight after a color is picked when highlights are on', () => {
    visit(simple)
    cy.get('#show-highlights').check()
    cy.pickColor('colorD', 'EE1313')
    shouldOutlineOnly(['yoke5', 'yoke9'])

    cy.get('#colorA').focus()
    shouldOutlineOnly(['main', 'yoke12'])
  })

  it('uses the default for an unknown color in the URL', () => {
    visit(`${simple}?a=nonsense&b=EE1313`)
    cy.shouldHaveColor('colorA', '000000')
    shouldHaveFill('main', '000000')
    shouldHaveFill('yoke1', 'EE1313')
  })
})

describe('Copying the link', () => {
  const visit = (url, writeText) => {
    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.visit(url, {
      onBeforeLoad: win => {
        Object.defineProperty(win.navigator, 'clipboard', { value: { writeText } })
      }
    })
  }

  ;['fi', 'en', 'no'].forEach(locale => {
    ;['simple', 'multicolor'].forEach(type => {
      it(`copies the current URL in ${locale} ${type}`, () => {
        const { shareLink, copied } = translations[locale].share
        const writeText = cy.stub().as('writeText').resolves()
        const picker = type === 'simple' ? 'colorA' : 'main-color'

        visit(`/${locale}/patterns/sweaters/${type}/`, writeText)
        cy.pickColor(picker, 'EE1313')
        cy.contains('button', shareLink).click()
        cy.get('#share-status').should('have.text', copied)
        cy.location('href').then(href => {
          expect(href).to.include('EE1313')
          cy.get('@writeText').should('have.been.calledOnceWith', href)
        })

        cy.pickColor(picker, 'FEFEFE')
        cy.get('#share-status').should('have.text', '')
      })
    })
  })

  it('tells when copying fails', () => {
    visit('/en/patterns/sweaters/simple/', cy.stub().rejects(new Error('Not allowed')))
    cy.get('#copy-link').click()
    cy.get('#share-status').should('have.text', translations.en.share.failed)
  })

  it('keeps the status when the page finishes loading', () => {
    visit('/en/patterns/sweaters/simple/', cy.stub().resolves())
    cy.get('#copy-link').click()
    cy.get('#share-status').should('have.text', translations.en.share.copied)
    cy.window().then(win => win.dispatchEvent(new win.Event('load')))
    cy.get('#share-status').should('have.text', translations.en.share.copied)
  })

  it('does not confirm copying if the colors changed meanwhile', () => {
    let finishCopying
    const copying = new Promise(resolve => {
      finishCopying = resolve
    })

    visit('/en/patterns/sweaters/simple/', () => copying)
    cy.get('#copy-link').click()
    cy.pickColor('colorA', 'EE1313')
    cy.then(() => finishCopying())
    cy.wait(100)
    cy.get('#share-status').should('have.text', '')
  })
})

describe('Sharing an image', () => {
  const visit = (url, share) => {
    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.visit(url, {
      onBeforeLoad: win => {
        cy.stub(win.HTMLAnchorElement.prototype, 'click').as('download')
        if (share) {
          win.navigator.canShare = () => true
          win.navigator.share = share
        } else {
          win.navigator.canShare = undefined
        }
      }
    })
  }

  ;['fi', 'en', 'no'].forEach(locale => {
    ;['simple', 'multicolor'].forEach(type => {
      it(`shares the image in ${locale} ${type}`, () => {
        const { shareImage } = translations[locale].share
        const share = cy.stub().as('share').resolves()
        const picker = type === 'simple' ? 'colorA' : 'main-color'

        visit(`/${locale}/patterns/sweaters/${type}/`, share)
        cy.pickColor(picker, 'EE1313')
        cy.contains('button', shareImage).click()
        cy.get('@share').should('have.been.calledOnce')
        cy.get('@share')
          .then(stub => {
            const { files } = stub.firstCall.args[0]
            expect(files).to.have.length(1)
            expect(files[0].name).to.equal(`neule-art-${type}.png`)
            expect(files[0].type).to.equal('image/png')
            expect(files[0].size).to.be.greaterThan(0)
            return cy.window().then(win => win.createImageBitmap(files[0]))
          })
          // Instagram's portrait size
          .should(image => {
            expect(image.width).to.equal(1080)
            expect(image.height).to.equal(1350)
          })
        cy.get('#share-status').should('have.text', '')
      })
    })
  })

  it('combines the sections that have the same color', () => {
    visit('/en/patterns/sweaters/multicolor/', cy.stub().as('share').resolves())
    cy.window().then(win => cy.spy(win.CanvasRenderingContext2D.prototype, 'fillText').as('fillText'))
    // The main color is stone blue
    cy.pickColor('yoke12', '5D6D7E')
    cy.get('#share-image').click()
    cy.get('@share').should('have.been.calledOnce')
    cy.get('@fillText').then(spy => {
      const texts = spy.getCalls().map(call => call.args[0])
      expect(texts).to.include('Main color and Yoke 12')
      expect(texts).not.to.include('Yoke 12')
      expect(texts.filter(text => text === 'stone blue\u00a0(9418)')).to.have.length(1)
    })
  })

  it('downloads the image when sharing files is not supported', () => {
    visit('/en/patterns/sweaters/multicolor/')
    cy.get('#share-image').click()
    cy.get('#share-status').should('have.text', translations.en.share.imageDownloaded)
    cy.get('@download').should('have.been.calledOnce')
    cy.get('@download').then(stub => {
      const link = stub.firstCall.thisValue
      expect(link.download).to.equal('neule-art-multicolor.png')
      expect(link.href).to.match(/^blob:/)
    })
  })

  it('says nothing when sharing is cancelled', () => {
    visit('/en/patterns/sweaters/simple/', cy.stub().rejects(new DOMException('Cancelled', 'AbortError')))
    cy.get('#share-image').click()
    cy.wait(500)
    cy.get('#share-status').should('have.text', '')
  })

  it('downloads the image when sharing fails', () => {
    visit('/en/patterns/sweaters/simple/', cy.stub().rejects(new DOMException('Not allowed', 'NotAllowedError')))
    cy.get('#share-image').click()
    cy.get('#share-status').should('have.text', translations.en.share.imageDownloaded)
    cy.get('@download').should('have.been.calledOnce')
  })

  it('tells when creating the image fails', () => {
    const share = cy.stub().as('share').resolves()
    visit('/en/patterns/sweaters/simple/', share)
    cy.window().then(win => cy.stub(win.HTMLCanvasElement.prototype, 'toBlob').callsFake(callback => callback(null)))
    cy.get('#share-image').click()
    cy.get('#share-status').should('have.text', translations.en.share.imageFailed)
    cy.get('@share').should('not.have.been.called')
    cy.get('@download').should('not.have.been.called')
  })

  ;['simple', 'multicolor'].forEach(type => {
    it(`keeps room for the shirt when the labels are long in ${type}`, () => {
      visit(`/fi/patterns/sweaters/${type}/`, cy.stub().as('share').resolves())
      cy.document().then(doc => {
        doc.querySelectorAll('[id$="-label"]').forEach(label => {
          label.textContent = `${label.textContent} ${'pitkä '.repeat(40)}`
        })
      })
      cy.window().then(win => cy.spy(win.CanvasRenderingContext2D.prototype, 'drawImage').as('drawImage'))
      cy.get('#share-image').click()
      cy.get('@share').should('have.been.calledOnce')
      cy.get('@drawImage').then(spy => {
        const [, , , width, height] = spy.firstCall.args
        expect(width).to.be.greaterThan(0)
        expect(height).to.be.greaterThan(0)
      })
    })
  })
})

describe('Without Intl.ListFormat', () => {
  it('still updates the page when a color is picked', () => {
    const summaryData = /(<script[^>]*id="store-summary-data"[^>]*>)[^]*?(<\/script>)/
    const data = {
      texts: { allColors: 'All colors:' },
      stores: ['Store A', 'Store B'].map(name => ({ name, unavailable: [] }))
    }

    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.intercept('/en/patterns/sweaters/simple/', req => {
      req.continue(res => {
        res.body = res.body.replace(summaryData, `$1${JSON.stringify(data)}$2`)
      })
    })
    cy.visit('/en/patterns/sweaters/simple/', {
      onBeforeLoad: win => {
        win.Intl.ListFormat = undefined
      }
    })

    cy.get('#store-summary').should('have.text', 'All colors: Store A, Store B.')
    cy.pickColor('colorA', 'EE1313')
    cy.location('search').should('include', 'EE1313')
  })
})

describe('Color combobox', () => {
  const black = '000000'
  const isOpen = () => cy.get('#colorA').should('have.attr', 'aria-expanded', 'true')
  const isClosed = () => {
    cy.get('#colorA').should('have.attr', 'aria-expanded', 'false').and('not.have.attr', 'aria-activedescendant')
    cy.get('#colorA-listbox').should('not.be.visible')
  }
  const press = (key, options = {}) => cy.get('#colorA').trigger('keydown', { key, ...options })
  const option = index => cy.get('#colorA-listbox [role="option"]').eq(index)
  const isActive = index => {
    option(index)
      .should('have.class', 'active')
      .and('be.visible')
      .invoke('attr', 'id')
      .then(id => cy.get('#colorA').should('have.attr', 'aria-activedescendant', id))
    cy.focused().should('have.id', 'colorA')
  }
  const isActiveColor = name => cy.get('#colorA-listbox .active').should('contain.text', `${name} (`)

  beforeEach(() => {
    cy.intercept('https://eu.umami.is/**', { statusCode: 204 })
    cy.visit('/en/patterns/sweaters/simple/')
    cy.get('#colorA').focus()
  })

  it('shows the matching color box in every option', () => {
    cy.get('#colorA').click()
    cy.get('#colorA-listbox [role="option"]').each($option => {
      const [r, g, b] = $option[0].dataset.value.match(/../g).map(part => parseInt(part, 16))
      expect($option.find('.color-swatch').css('background-color')).to.equal(`rgb(${r}, ${g}, ${b})`)
    })
  })

  it('opens at the current color without changing it', () => {
    ;[['ArrowDown'], ['ArrowDown', { altKey: true }], ['Enter'], [' ']].forEach(([key, options]) => {
      isClosed()
      press(key, options)
      isOpen()
      isActiveColor('black')
      press('Escape')
    })
    isClosed()
    cy.shouldHaveColor('colorA', black)
  })

  it('opens at the first or the last option', () => {
    ;[
      ['ArrowUp', 0],
      ['Home', 0],
      ['End', 44]
    ].forEach(([key, index]) => {
      press(key)
      isOpen()
      isActive(index)
      press('Escape')
    })
  })

  it('moves between options and stops at the ends', () => {
    press('Home')
    press('ArrowUp')
    isActive(0)
    press('ArrowDown')
    isActive(1)
    press('PageDown')
    isActive(11)
    press('PageUp')
    isActive(1)
    press('PageUp')
    isActive(0)
    press('End')
    press('ArrowDown')
    isActive(44)
    press('PageDown')
    isActive(44)
    press('ArrowUp')
    isActive(43)
    cy.shouldHaveColor('colorA', black)
  })

  it('selects with Enter, Space and Alt + Up', () => {
    ;[['Enter'], [' '], ['ArrowUp', { altKey: true }]].forEach(([key, options], index) => {
      press('Home')
      for (let i = 0; i < index; i++) press('ArrowDown')
      press(key, options)
      isClosed()
      option(index)
        .invoke('attr', 'data-value')
        .then(value => {
          cy.shouldHaveColor('colorA', value)
          cy.location('search').should('contain', `a=${value}`)
        })
      cy.focused().should('have.id', 'colorA')
    })
  })

  it('selects when the focus moves away, also with Tab', () => {
    press('Home')
    cy.get('#colorB').focus()
    isClosed()
    option(0)
      .invoke('attr', 'data-value')
      .then(value => cy.shouldHaveColor('colorA', value))

    cy.get('#colorA').focus()
    press('End')
    cy.press(Cypress.Keyboard.Keys.TAB)
    cy.focused().should('have.id', 'colorB')
    isClosed()
    option(44)
      .invoke('attr', 'data-value')
      .then(value => cy.shouldHaveColor('colorA', value))
  })

  it('keeps the color with Escape and when the combobox is clicked', () => {
    press('End')
    press('Escape')
    isClosed()
    press('End')
    cy.get('#colorA').click()
    isClosed()
    cy.shouldHaveColor('colorA', black)
    cy.location('search').should('be.empty')
  })

  it('does nothing when the current color is selected again', () => {
    cy.window().then(win => {
      const onChange = cy.stub().as('change')
      win.document.querySelector('.colors-form').addEventListener('change', onChange)
      cy.wrap(win.history.length).as('historyLength')
    })
    cy.pickColor('colorA', black)
    isClosed()
    cy.get('@change').should('not.have.been.called')
    cy.location('search').should('be.empty')
    cy.get('@historyLength').then(length => cy.window().its('history.length').should('equal', length))
  })

  it('finds options by typing', () => {
    cy.clock()
    press('g')
    press('a')
    press('r')
    isOpen()
    isActiveColor('garnet red')

    cy.tick(500)
    press('m')
    isActiveColor('milkyway')
    press('m')
    isActiveColor('mimosa')
    cy.tick(500)

    press('a', { ctrlKey: true })
    press('a', { metaKey: true })
    isActiveColor('mimosa')
    press('Enter')
    cy.shouldHaveColor('colorA', 'F1C40F')
  })

  it('moves to the first match, and through the rest when the letter is repeated', () => {
    // The current color, black, also starts with b but is not the first one
    press('b')
    isActiveColor('barley')
    press('b')
    isActiveColor('black')
    press('b')
    isActiveColor('black heather')
    press('Escape')

    press('Enter')
    isActiveColor('black')
    press('b')
    isActiveColor('barley')
  })

  it('treats Space as part of the search while typing', () => {
    cy.clock()
    ;[...'black sheep'].forEach(key => press(key))
    isOpen()
    isActiveColor('black sheep')
    cy.shouldHaveColor('colorA', black)

    cy.tick(500)
    press(' ')
    isClosed()
    cy.location('search').should('not.be.empty')
  })

  it('stays open without selecting when the window loses focus', () => {
    press('Home')
    // The combobox is still the active element, like when switching to another window
    cy.get('#colorA').trigger('blur', { bubbles: false })
    isOpen()
    isActive(0)
    cy.location('search').should('be.empty')
    press('Escape')
    isClosed()
    cy.shouldHaveColor('colorA', black)
  })

  it('closes when tapped outside, even if the combobox keeps the focus', () => {
    cy.get('#colorA').click()
    cy.get('#colorA-listbox').should('be.visible')
    cy.get('#colorA-listbox [role="option"]').first().trigger('pointerup', { pointerType: 'touch' })
    cy.get('#colorA-listbox').should('be.visible')
    cy.get('h1').trigger('pointerup', { pointerType: 'touch' })
    cy.focused().should('have.id', 'colorA')
    isClosed()
    cy.location('search').should('be.empty')
  })

  it('focuses the combobox when the label is clicked', () => {
    cy.get('#colorB-label').click()
    cy.focused().should('have.id', 'colorB')
  })
})

describe('Without JavaScript', () => {
  it('highlights only the sections of the focused select', () => {
    cy.intercept('/js/index.js', { headers: { 'content-type': 'text/javascript' }, body: '' })
    cy.visit('/en/patterns/sweaters/simple/')
    cy.get('#show-highlights').check()
    cy.get('select#colorA').focus()
    cy.get('.shirt [data-section="main"]').should('have.css', 'opacity', '1')
    cy.get('.shirt [data-section="yoke1"]').should('have.css', 'opacity', '0.05')
  })

  ;[
    ['simple', 4],
    ['multicolor', 15]
  ].forEach(([pattern, count]) => {
    it(`has native selects and a submit button in the ${pattern} pattern`, () => {
      cy.intercept('/js/index.js', { headers: { 'content-type': 'text/javascript' }, body: '' }).as('script')
      cy.visit(`/fi/patterns/sweaters/${pattern}/`)
      cy.wait('@script')
      cy.get('[role="combobox"]').should('not.exist')
      cy.get('.color-picker > select:visible').should('have.length', count)
      cy.get('.color-picker > select')
        .first()
        .then($select => {
          cy.get(`label[for="${$select[0].id}"]`).should('be.visible')
          cy.wrap($select).select('EE1313')
          cy.contains('button', 'Katso tulos').should('be.visible').click()
          cy.location('search').should('contain', `${$select[0].name}=EE1313`)
        })
    })

    it(`hides the native selects and the submit button with JavaScript in the ${pattern} pattern`, () => {
      cy.visit(`/fi/patterns/sweaters/${pattern}/`)
      cy.get('.combobox:visible').should('have.length', count)
      cy.get('.color-picker > select').should('have.length', count).and('not.be.visible')
      cy.contains('button', 'Katso tulos').should('not.be.visible')
    })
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

describe('Store summary', () => {
  const simple = '/en/patterns/sweaters/simple/'
  const texts = translations.en.storeSummary
  const countryNames = { fi: 'Norja', en: 'Norway', no: 'Norge' }

  const getExpected = colorValues => {
    const selected = colorValues.map(value => yarnColors.find(({ colorValue }) => colorValue === value))
    const missing = stores.map(store => ({
      name: yarnStores[store].name,
      colors: selected
        .filter(({ code }) => !stock.find(item => item.code === code).availability[store])
        .map(({ value, code }) => `${value} (${code})`)
    }))
    return {
      complete: missing.filter(({ colors }) => !colors.length),
      incomplete: missing.filter(({ colors }) => colors.length)
    }
  }

  // Stock changes daily, so use fixed data where the result needs to be known
  const visitWithStores = (summaryStores, url = simple) => {
    cy.intercept({ method: 'GET', pathname: simple }, req => {
      req.headers['accept-encoding'] = 'identity'
      delete req.headers['if-none-match']
      req.continue(res => {
        res.body = res.body.replace(
          /(<script type="application\/json" id="store-summary-data">)[^<]*/,
          (_, tag) => tag + JSON.stringify({ texts, stores: summaryStores })
        )
      })
    })
    cy.visit(url)
  }

  const black = { value: '000000', label: 'black (0059)' }
  const crimson = { value: 'EE1313', label: 'crimson red (9434)' }
  const summaryShouldBe = (paragraphs, items) => {
    cy.get('#store-summary').should($summary => {
      const textsOf = selector => [...$summary[0].querySelectorAll(selector)].map(element => element.textContent)
      expect(textsOf('p')).to.deep.equal(paragraphs)
      expect(textsOf('li')).to.deep.equal(items)
    })
  }

  ;[
    ['simple', 'fourColors'],
    ['multicolor', 'multipleColors']
  ].forEach(([pattern, key]) => {
    ;['fi', 'en', 'no'].forEach(locale => {
      it(`matches the stock for the default colors in the ${pattern} pattern in ${locale}`, () => {
        const { complete, incomplete } = getExpected(colorOptions[key].map(({ defaultColor }) => defaultColor))
        const { allColors, someMissing, noStoreHasAll } = translations[locale].storeSummary

        cy.visit(`/${locale}/patterns/sweaters/${pattern}/`)
        cy.get('#store-summary li').should('have.length', incomplete.length)
        incomplete.forEach(({ name, colors }, index) => {
          cy.get('#store-summary li')
            .eq(index)
            .should('contain', name)
            .and('contain', `: ${colors.join(', ')}`)
        })
        if (complete.length) {
          cy.get('#store-summary p').first().should('contain', allColors)
          complete.forEach(({ name }) => cy.get('#store-summary p').first().should('contain', name))
        }
        if (incomplete.length) {
          cy.get('#store-summary p')
            .last()
            .should('have.text', complete.length ? someMissing : noStoreHasAll)
        }
        cy.get('#store-summary').should('contain', `Den lykkelige sau (${countryNames[locale]})`)
      })
    })
  })

  it('updates when a color is changed and restored', () => {
    visitWithStores([
      { name: 'Store A', unavailable: [] },
      { name: 'Store B', unavailable: [crimson] }
    ])
    const allStores = [`${texts.allColors} Store A and Store B.`]
    summaryShouldBe(allStores, [])

    cy.pickColor('colorA', 'EE1313')
    summaryShouldBe([`${texts.allColors} Store A.`, texts.someMissing], ['Store B: crimson red (9434)'])

    cy.go('back')
    summaryShouldBe(allStores, [])
  })

  it('tells when no store has all the colors', () => {
    visitWithStores(
      [
        { name: 'Store A', unavailable: [black] },
        { name: 'Store B', unavailable: [black, crimson] }
      ],
      `${simple}?a=000000&b=EE1313&c=DC7633&d=AED6F1`
    )
    summaryShouldBe([texts.noStoreHasAll], ['Store A: black (0059)', 'Store B: black (0059), crimson red (9434)'])
  })

  it('lists a color once when several pickers use it', () => {
    visitWithStores([{ name: 'Store A', unavailable: [crimson] }], `${simple}?a=EE1313&b=EE1313&c=EE1313&d=AED6F1`)
    summaryShouldBe([texts.noStoreHasAll], ['Store A: crimson red (9434)'])
  })
})
