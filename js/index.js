const colors = {
  '000000': 'black',
  'FEFEFE': 'white',
  'E6E9EF': 'ash',
  'DAD3D7': 'light grey',
  '56595F': 'grey',
  '3D383B': 'dark grey',
  '111111': 'black heather',
  '1C2833': 'rough sea',
  'FAD7A0': 'straw',
  'EDBB99': 'barley',
  'B3752E': 'murky',
  '603505': 'chocolate',
  '2D1901': 'black sheep',
  '653C00': 'acorn',
  '9D845F': 'oatmeal',
  'E0DEE3': 'light beige',
  '5D6D7E': 'stone blue',
  '98B1C5': 'air blue',
  '2E6592': 'fjord blue',
  '094D6D': 'ocean blue',
  '0B0B45': 'navy blue',
  '07587E': 'lapis blue',
  'AED6F1': 'heaven blue',
  'BCA2D6': 'milkyway',
  '604978': 'grape',
  '943126': 'brick',
  '873600': 'rust',
  'B9770E': 'golden',
  'F1C40F': 'mimosa',
  'DC7633': 'apricot',
  '961060': 'royal fuchsia',
  'FA98D2': 'pink',
  'EE1313': 'crimson red',
  '890808': 'garnet red',
  '4A235A': 'violet',
  'A2905C': 'frostbite',
  '703F03': 'moor',
  'C5CC7B': 'celery green',
  '0E6655': 'lyme grass',
  '144703': 'pine green',
  '9DDB13': 'spring green',
  '13DBD6': 'glacier blue',
  '037C79': 'lagoon',
  '023F3D': 'bottle green',
  '013130': 'galaxy'
}

const adjustColor = colorCode => {
  switch (colorCode.toUpperCase()) {
    // Light Beige
    case 'FAE5D3':
      return 'E0DEE3'
    // White
    case 'E3DEC9':
      return 'FEFEFE'
    // Ash
    case 'FFFFFF':
      return 'E6E9EF'
    default:
      return colorCode
  }
}

const patterns = {
  simple: [
    { key: 'a', id: 'colorA', defaultColor: '000000', sections: ['main', 'yoke12'] },
    {
      key: 'b',
      id: 'colorB',
      defaultColor: '037C79',
      sections: ['sleevePrimary', 'yoke1', 'yoke2', 'yoke4', 'yoke6', 'yoke8', 'yoke10']
    },
    {
      key: 'c',
      id: 'colorC',
      defaultColor: 'DC7633',
      sections: ['sleeveSecondary', 'yoke3', 'yoke7', 'yoke11']
    },
    { key: 'd', id: 'colorD', defaultColor: 'AED6F1', sections: ['yoke5', 'yoke9'] }
  ],
  multicolor: [
    { key: 'main', id: 'main-color', defaultColor: '5D6D7E', sections: ['main'] },
    { key: 'sleevePrimary', id: 'sleeve-primary', defaultColor: '2D1901', sections: ['sleevePrimary'] },
    { key: 'sleeveSecondary', id: 'sleeve-secondary', defaultColor: '0B0B45', sections: ['sleeveSecondary'] },
    { key: 'yoke1', id: 'yoke1', defaultColor: 'B9770E', sections: ['yoke1'] },
    { key: 'yoke2', id: 'yoke2', defaultColor: '890808', sections: ['yoke2'] },
    { key: 'yoke3', id: 'yoke3', defaultColor: '037C79', sections: ['yoke3'] },
    { key: 'yoke4', id: 'yoke4', defaultColor: '873600', sections: ['yoke4'] },
    { key: 'yoke5', id: 'yoke5', defaultColor: 'BCA2D6', sections: ['yoke5'] },
    { key: 'yoke6', id: 'yoke6', defaultColor: '56595F', sections: ['yoke6'] },
    { key: 'yoke7', id: 'yoke7', defaultColor: 'FEFEFE', sections: ['yoke7'] },
    { key: 'yoke8', id: 'yoke8', defaultColor: '144703', sections: ['yoke8'] },
    { key: 'yoke9', id: 'yoke9', defaultColor: 'FAD7A0', sections: ['yoke9'] },
    { key: 'yoke10', id: 'yoke10', defaultColor: '943126', sections: ['yoke10'] },
    { key: 'yoke11', id: 'yoke11', defaultColor: '4A235A', sections: ['yoke11'] },
    { key: 'yoke12', id: 'yoke12', defaultColor: '9D845F', sections: ['yoke12'] }
  ]
}

const getColorOrDefault = (value, defaultColor) => {
  const color = adjustColor(value || '').toUpperCase()
  return color in colors ? color : defaultColor
}

const updateShirt = (pickers, selectedColors) => {
  pickers.forEach(({ sections }, index) => {
    sections.forEach(section => {
      document.querySelectorAll(`.shirt [data-section="${section}"]`).forEach(path => {
        path.style.fill = `#${selectedColors[index]}`
      })
    })
  })
}

const updateColorVisibility = selectedColors => {
  document.querySelectorAll('.yarn-availability-list > li').forEach(li => {
    li.style.display = selectedColors.includes(li.id) ? 'block' : 'none'
  })
}

const updateShirtDescription = (selectedColors, locale) => {
  let beginning

  switch (locale) {
    case 'fi':
      beginning = 'Kuva villapaidasta seuraavilla lankaväreillä (ensimmäisenä pääväri)'
      break
    case 'no':
      beginning = 'Bilde av en genser med følgende farger (første hovedfarge)'
      break
    default:
      beginning = 'Image of a sweater with the following colors (first main color)'
  }

  const colorNames = selectedColors.map(color => colors[color]).join(', ')

  document.getElementById('shirt-visually-hidden-text').innerText = `${beginning}: ${colorNames}`
}

const getRandomColors = (allColors, colors, numOfColors = 4) => {
  if (colors.length === numOfColors) {
    return colors
  } else {
    const randomColor = allColors[Math.floor(Math.random() * allColors.length)]
    const restOfTheColors = allColors.filter(item => item !== randomColor)
    const randomColors = [...colors, randomColor]
    return getRandomColors(restOfTheColors, randomColors, numOfColors)
  }
}

const generateRandomLinkHref = (locale, keys, path) => {
  let yarnColors = []
  document
    .querySelector('form select')
    .querySelectorAll('option')
    .forEach(item => yarnColors.push(item.value))

  const colorsArr = getRandomColors(yarnColors, [], 15)

  const colors = `?${keys.map((key, index) => `${key}=${colorsArr[index]}`).join('&')}`
  return `/${locale}/patterns/sweaters/${path}/${colors}`
}

const buildUrl = (locale, url) => {
  const localeFromPath = url.pathname.substring(1, 3)
  return url.pathname.replace(localeFromPath, locale) + url.search
}

const setupNavigation = url => {
  const navUrlFi = buildUrl('fi', url)
  const navUrlEn = buildUrl('en', url)
  const navUrlNo = buildUrl('no', url)

  const fiNav = document.getElementById('switch-locale-fi')

  const enNav = document.getElementById('switch-locale-en')

  const noNav = document.getElementById('switch-locale-no')

  fiNav.setAttribute('href', navUrlFi)
  enNav.setAttribute('href', navUrlEn)
  noNav.setAttribute('href', navUrlNo)
}

const render = (pickers, locale) => {
  const url = new URL(window.location.href)
  const selectedColors = pickers.map(({ key, defaultColor }) =>
    getColorOrDefault(url.searchParams.get(key), defaultColor)
  )

  pickers.forEach(({ id }, index) => {
    document.getElementById(id).value = selectedColors[index]
  })

  updateShirt(pickers, selectedColors)
  updateColorVisibility(selectedColors)
  updateShirtDescription(selectedColors, locale)
  setupNavigation(url)
}

const updateHistory = (method, url) => History.prototype[method].call(window.history, null, '', url)

const setupColorChanges = (pickers, type, locale) => {
  const settleTime = 1000
  let pending = null

  const settle = () => {
    if (!pending) return
    const { picker, color, timer } = pending
    clearTimeout(timer)
    pending = null
    window.umami?.track('Color changed', { type, language: locale, picker, color })
  }

  document.querySelector('.colors-form').addEventListener('change', ({ target }) => {
    const url = new URL(window.location.href)
    pickers.forEach(({ key, id }) => url.searchParams.set(key, document.getElementById(id).value))

    const isSameChange = pending?.picker === target.name
    if (isSameChange) {
      clearTimeout(pending.timer)
    } else {
      settle()
    }
    pending = { picker: target.name, color: target.value, timer: setTimeout(settle, settleTime) }

    updateHistory(isSameChange ? 'replaceState' : 'pushState', url)
    render(pickers, locale)
  })

  addEventListener('popstate', event => {
    event.stopImmediatePropagation()
    settle()
    render(pickers, locale)
  })

  addEventListener('pagehide', settle)
}

const setupHighlightToggle = (type, locale) => {
  const storageKey = 'show-highlights'
  const toggle = document.getElementById('show-highlights')

  const restore = () => {
    try {
      toggle.checked = localStorage.getItem(storageKey) === 'true'
    } catch {
      // Keep the current state
    }
  }

  restore()
  addEventListener('pageshow', restore)

  toggle.addEventListener('change', () => {
    try {
      localStorage.setItem(storageKey, toggle.checked)
    } catch {
      // Nothing to do
    }
    window.umami?.track('Highlights toggled', { type, language: locale, enabled: toggle.checked })
  })
}

const setupAvailabilityFilter = () => {
  const toggle = document.getElementById('show-available')
  if (!toggle) return

  const language = window.location.pathname.substring(1, 3)

  toggle.addEventListener('change', () => {
    window.umami?.track('Show available toggled', { language, enabled: toggle.checked })
  })
}

const setupPattern = () => {
  const match = window.location.pathname.match(/^\/(fi|en|no)\/patterns\/sweaters\/(simple|multicolor)\/$/)
  if (!match) return

  const [, locale, type] = match
  const pickers = patterns[type]

  render(pickers, locale)
  addEventListener('load', () => render(pickers, locale))

  const randomLinkHref = generateRandomLinkHref(
    locale,
    pickers.map(({ key }) => key),
    type
  )
  document.getElementById('cta-link').setAttribute('href', randomLinkHref)

  setupColorChanges(pickers, type, locale)
  setupHighlightToggle(type, locale)
}

setupPattern()
setupAvailabilityFilter()
