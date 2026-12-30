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

const createElement = (tag, attributes, ...children) => {
  const element = document.createElement(tag)
  Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value))
  element.append(...children)
  return element
}

const replaceSelect = id => {
  const select = document.getElementById(id)
  const labelId = `${id}-label`
  const listboxId = `${id}-listbox`

  const options = [...select.options].map(({ value, text }) => {
    const swatch = createElement('span', { class: 'color-swatch', 'aria-hidden': 'true' })
    swatch.style.backgroundColor = `#${value}`
    return createElement(
      'div',
      { role: 'option', id: `${id}-${value}`, 'data-value': value, 'aria-selected': 'false' },
      swatch,
      createElement('span', {}, text)
    )
  })

  const combobox = createElement('div', {
    id,
    class: 'combobox',
    role: 'combobox',
    tabindex: '0',
    'aria-controls': listboxId,
    'aria-expanded': 'false',
    'aria-haspopup': 'listbox',
    'aria-labelledby': labelId
  })
  const listbox = createElement(
    'div',
    {
      id: listboxId,
      class: 'combobox-listbox',
      role: 'listbox',
      tabindex: '-1',
      'aria-labelledby': labelId,
      hidden: ''
    },
    ...options
  )

  document.getElementById(labelId).removeAttribute('for')
  select.id = `${id}-select`
  select.hidden = true
  select.after(combobox, listbox)
}

const getPicker = id => {
  const combobox = document.getElementById(id)
  const listbox = document.getElementById(`${id}-listbox`)

  return {
    combobox,
    listbox,
    label: document.getElementById(`${id}-label`),
    input: document.getElementById(`${id}-select`),
    options: [...listbox.querySelectorAll('[role="option"]')]
  }
}

const getPickerValue = id => getPicker(id).input.value

const setPickerValue = (id, value) => {
  const { combobox, input, options } = getPicker(id)
  const selected = options.find(option => option.dataset.value === value)

  input.value = value
  options.forEach(option => option.setAttribute('aria-selected', option === selected))
  combobox.replaceChildren(...selected.cloneNode(true).childNodes)
}

// https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/
const setupCombobox = id => {
  const { combobox, listbox, label, input, options } = getPicker(id)
  const pageSize = 10
  const typingTime = 500
  const lastIndex = options.length - 1
  let activeIndex = 0
  let typed = ''
  let previousSearch = ''
  let typingTimer

  const isOpen = () => !listbox.hidden

  const setActive = index => {
    activeIndex = Math.max(0, Math.min(index, lastIndex))
    options.forEach((option, i) => option.classList.toggle('active', i === activeIndex))
    combobox.setAttribute('aria-activedescendant', options[activeIndex].id)
    options[activeIndex].scrollIntoView({ block: 'nearest' })
  }

  const open = (index = options.findIndex(option => option.dataset.value === input.value)) => {
    listbox.hidden = false
    combobox.setAttribute('aria-expanded', 'true')
    listbox.scrollIntoView({ block: 'nearest' })
    setActive(index)
  }

  const close = () => {
    listbox.hidden = true
    combobox.setAttribute('aria-expanded', 'false')
    combobox.removeAttribute('aria-activedescendant')
    clearTimeout(typingTimer)
    typed = ''
    previousSearch = ''
  }

  const select = () => {
    const { value } = options[activeIndex].dataset
    close()
    if (value === input.value) return
    setPickerValue(id, value)
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }

  const type = character => {
    if (!isOpen()) open()

    clearTimeout(typingTimer)
    typingTimer = setTimeout(() => (typed = ''), typingTime)
    typed += character.toLowerCase()

    const isRepeated = [...typed].every(item => item === typed[0])
    const search = isRepeated ? typed[0] : typed
    const start = isRepeated && search === previousSearch ? activeIndex + 1 : 0
    previousSearch = search
    const match = options
      .map((_, i) => (start + i) % options.length)
      .find(i => options[i].textContent.toLowerCase().startsWith(search))

    if (match !== undefined) setActive(match)
  }

  const closedKeys = {
    ArrowDown: () => open(),
    ArrowUp: () => open(0),
    Enter: () => open(),
    ' ': () => open(),
    Home: () => open(0),
    End: () => open(lastIndex)
  }

  const openKeys = {
    ArrowDown: () => setActive(activeIndex + 1),
    ArrowUp: ({ altKey }) => (altKey ? select() : setActive(activeIndex - 1)),
    Enter: select,
    ' ': select,
    Escape: close,
    Home: () => setActive(0),
    End: () => setActive(lastIndex),
    PageUp: () => setActive(activeIndex - pageSize),
    PageDown: () => setActive(activeIndex + pageSize)
  }

  combobox.addEventListener('keydown', event => {
    const { key, altKey, ctrlKey, metaKey } = event
    if (ctrlKey || metaKey) return

    const action = (isOpen() ? openKeys : closedKeys)[key]
    if (key === ' ' && typed) {
      event.preventDefault()
      type(key)
    } else if (action) {
      event.preventDefault()
      action(event)
    } else if (key.length === 1 && key !== ' ' && !altKey) {
      event.preventDefault()
      type(key)
    }
  })

  combobox.addEventListener('click', () => (isOpen() ? close() : open()))
  combobox.addEventListener('blur', () => {
    if (isOpen() && document.activeElement !== combobox) select()
  })
  document.addEventListener('pointerup', ({ target, pointerType }) => {
    if (pointerType === 'mouse' || !isOpen()) return
    if (!combobox.contains(target) && !listbox.contains(target)) select()
  })
  label.addEventListener('click', () => combobox.focus())

  listbox.addEventListener('mousedown', event => event.preventDefault())
  listbox.addEventListener('click', ({ target }) => {
    const index = options.indexOf(target.closest('[role="option"]'))
    if (index === -1) return
    setActive(index)
    select()
  })

  addEventListener('popstate', close)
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

const formatList = (items, locale) => {
  if (!Intl.ListFormat) return items.join(', ')
  return new Intl.ListFormat(locale === 'no' ? 'nb' : locale).format(items)
}

const updateStoreSummary = (selectedColors, locale) => {
  const { texts, stores } = JSON.parse(document.getElementById('store-summary-data').textContent)
  const uniqueColors = [...new Set(selectedColors)]

  const storesWithMissing = stores.map(({ name, unavailable }) => ({
    name,
    missing: uniqueColors.flatMap(color => unavailable.find(({ value }) => value === color)?.label ?? [])
  }))
  const complete = storesWithMissing.filter(({ missing }) => !missing.length).map(({ name }) => name)
  const incomplete = storesWithMissing.filter(({ missing }) => missing.length)

  const content = []
  if (complete.length) {
    content.push(createElement('p', {}, `${texts.allColors} ${formatList(complete, locale)}.`))
  }
  if (incomplete.length) {
    const items = incomplete.map(({ name, missing }) => createElement('li', {}, `${name}: ${missing.join(', ')}`))
    content.push(
      createElement('p', {}, complete.length ? texts.someMissing : texts.noStoreHasAll),
      createElement('ul', {}, ...items)
    )
  }

  document.getElementById('store-summary').replaceChildren(...content)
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
    .querySelector('.combobox-listbox')
    .querySelectorAll('[role="option"]')
    .forEach(item => yarnColors.push(item.dataset.value))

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

const setShareStatus = text => {
  document.getElementById('share-status').textContent = text
}

const render = (pickers, locale) => {
  const url = new URL(window.location.href)
  const selectedColors = pickers.map(({ key, defaultColor }) =>
    getColorOrDefault(url.searchParams.get(key), defaultColor)
  )

  pickers.forEach(({ id }, index) => {
    setPickerValue(id, selectedColors[index])
  })

  updateShirt(pickers, selectedColors)
  updateColorVisibility(selectedColors)
  updateStoreSummary(selectedColors, locale)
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
    pickers.forEach(({ key, id }) => url.searchParams.set(key, getPickerValue(id)))

    const isSameChange = pending?.picker === target.name
    if (isSameChange) {
      clearTimeout(pending.timer)
    } else {
      settle()
    }
    pending = { picker: target.name, color: target.value, timer: setTimeout(settle, settleTime) }

    updateHistory(isSameChange ? 'replaceState' : 'pushState', url)
    render(pickers, locale)
    setShareStatus('')
  })

  addEventListener('popstate', event => {
    event.stopImmediatePropagation()
    settle()
    render(pickers, locale)
    setShareStatus('')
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

const setupShare = (type, locale) => {
  const button = document.getElementById('copy-link')

  button.addEventListener('click', async () => {
    const { copied, failed } = button.dataset
    const { href } = window.location
    setShareStatus('')

    try {
      await navigator.clipboard.writeText(href)
    } catch {
      setShareStatus(failed)
      return
    }
    if (window.location.href === href) setShareStatus(copied)
    window.umami?.track('Link copied', { type, language: locale })
  })

  document.querySelector('.share').hidden = false
}


const shareCard = {
  width: 1080,
  height: 1350,
  edge: 72,
  gap: 24,
  background: '#E6E1E9',
  text: '#1C1B20',
  orange: '#DC7633',
  title: 'Léttlopi',
  itemSpacing: 8,
  multicolorItemSpacing: 6,
  multicolorColumnWidth: 200,
  multicolorShirtWidth: 480,
  swatch: { size: 18, radius: 6, gap: 8 },
  titleFont: { size: 16, lineHeight: 24 },
  itemFont: { size: 12, lineHeight: 16 },
  logo: { scale: 3, size: 20, height: 18, barHeight: 5, barAboveBaseline: 2.4 }
}

const loadShareFonts = () =>
  Promise.all(
    [400, 700].map(weight => {
      const font = new FontFace('Roboto', `url(/fonts/roboto-${weight}.woff2)`, { weight: `${weight}` })
      document.fonts.add(font)
      return font.load()
    })
  ).catch(() => {
    // The image is drawn with a fallback font
  })

  const getShareItems = (pickers, locale) => {
  const items = new Map()
  pickers.forEach(({ id }) => {
    const { input } = getPicker(id)
    const label = document.getElementById(`${id}-label`).textContent.trim().replace(/:$/, '')
    const item = items.get(input.value) ?? { labels: [], name: input.selectedOptions[0].text.replace(/ \(/, '\u00a0(') }
    item.labels.push(label)
    items.set(input.value, item)
  })

  return [...items].map(([value, { labels, name }]) => ({
    label: formatList(labels, locale),
    name,
    color: `#${value}`
  }))
}

const loadShirtImage = (shirt, { width, height }, scale) =>
  new Promise((resolve, reject) => {
    const clone = shirt.cloneNode(true)
    clone.setAttribute('width', width * scale)
    clone.setAttribute('height', height * scale)
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
  })

  const fitShirt = (shirt, box) => {
  const { width, height } = shirt.viewBox.baseVal
  const ratio = Math.min(box.width / width, box.height / height)
  return { width: width * ratio, height: height * ratio }
}

const roundedRect = (ctx, x, y, width, height, radius) => {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + width, y, x + width, y + height, radius)
  ctx.arcTo(x + width, y + height, x, y + height, radius)
  ctx.arcTo(x, y + height, x, y, radius)
  ctx.arcTo(x, y, x + width, y, radius)
  ctx.closePath()
}

const setFont = (ctx, size, weight = 400) => {
  ctx.font = `${weight} ${size}px Roboto, sans-serif`
}

const fitText = (ctx, text, maxWidth) => {
  if (ctx.measureText(text).width <= maxWidth) return text
  let fitted = text
  while (fitted && ctx.measureText(`${fitted}…`).width > maxWidth) fitted = fitted.slice(0, -1)
  return `${fitted.trimEnd()}…`
}

const wrapText = (ctx, text, maxWidth) => {
  const lines = []
  let line = ''
  text.split(' ').forEach(word => {
    const candidate = line ? `${line} ${word}` : word
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate
    } else {
      lines.push(line)
      line = word
    }
  })
  lines.push(line)
  return lines.map(item => fitText(ctx, item, maxWidth))
}

const measureItem = (ctx, item, width) => {
  const { swatch, itemFont } = shareCard
  const textWidth = width - swatch.size - swatch.gap
  setFont(ctx, itemFont.size, 700)
  const labelLines = wrapText(ctx, item.label, textWidth)
  const labelWidth = Math.max(...labelLines.map(line => ctx.measureText(line).width))
  setFont(ctx, itemFont.size)
  const nameLines = wrapText(ctx, item.name, textWidth)
  const nameWidth = Math.max(...nameLines.map(line => ctx.measureText(line).width))
  return {
    color: item.color,
    width: swatch.size + swatch.gap + Math.max(labelWidth, nameWidth),
    labelLines,
    nameLines,
    height: (labelLines.length + nameLines.length) * itemFont.lineHeight
  }
}

const lineBaseline = (top, { size, lineHeight }) => top + (lineHeight + size * 0.72) / 2

const drawItem = (ctx, { color, labelLines, nameLines, height }, x, y) => {
  const { swatch, itemFont, text } = shareCard
  const swatchY = y + (height - swatch.size) / 2
  roundedRect(ctx, x, swatchY, swatch.size, swatch.size, swatch.radius)
  ctx.fillStyle = color
  ctx.fill()
  ctx.lineWidth = 1
  ctx.strokeStyle = text
  roundedRect(ctx, x + 0.5, swatchY + 0.5, swatch.size - 1, swatch.size - 1, swatch.radius - 0.5)
  ctx.stroke()

  const textX = x + swatch.size + swatch.gap
  let top = y
  ctx.fillStyle = text
  ;[
    [labelLines, 700],
    [nameLines, 400]
  ].forEach(([lines, weight]) => {
    setFont(ctx, itemFont.size, weight)
    lines.forEach(line => {
      ctx.fillText(line, textX, lineBaseline(top, itemFont))
      top += itemFont.lineHeight
    })
  })
}

const layoutList = (ctx, items, columns, columnWidth, itemSpacing = shareCard.itemSpacing) => {
  const { titleFont, text, title } = shareCard
  const measured = items.map(item => measureItem(ctx, item, columnWidth))
  const rows = []
  for (let i = 0; i < measured.length; i += columns) rows.push(measured.slice(i, i + columns))
  const rowHeights = rows.map(row => Math.max(...row.map(({ height }) => height)))
  setFont(ctx, titleFont.size)
  const titleWidth = ctx.measureText(title).width

  return {
    width: Math.max(titleWidth, ...measured.map(({ width }) => width)),
    height: titleFont.lineHeight + rowHeights.reduce((sum, height) => sum + itemSpacing + height, 0),
    draw: (x, y) => {
      ctx.fillStyle = text
      setFont(ctx, titleFont.size)
      ctx.fillText(title, x, lineBaseline(y, titleFont))
      let top = y + titleFont.lineHeight
      rows.forEach((row, index) => {
        top += itemSpacing
        row.forEach((item, column) => drawItem(ctx, item, x + column * columnWidth, top))
        top += rowHeights[index]
      })
    }
  }
}

const drawLogo = ctx => {
  const { logo, orange, text, edge, height } = shareCard
  ctx.setTransform(logo.scale, 0, 0, logo.scale, 0, 0)
  const x = edge / logo.scale
  const barTop = (height - edge) / logo.scale - logo.barHeight
  setFont(ctx, logo.size, 700)
  const width = ctx.measureText('Neule.art').width
  ctx.fillStyle = orange
  ctx.fillRect(x + 1, barTop, width - 2, logo.barHeight)
  ctx.fillStyle = text
  ctx.fillText('Neule.art', x, barTop + logo.barAboveBaseline)
}

const getFrame = scale => {
  const { edge, logo, gap } = shareCard
  return {
    width: shareCard.width / scale,
    height: shareCard.height / scale,
    edge: edge / scale,
    logo: (logo.height * logo.scale) / scale + gap
  }
}

const layoutSimple = (ctx, items) => {
  for (let scale = 3; ; scale -= 0.25) {
    const { width, height, edge, logo } = getFrame(scale)
    const list = layoutList(ctx, items, 2, (width - edge * 2) / 2)
    const listTop = height - edge - logo - list.height
    const shirtHeight = listTop - shareCard.gap - edge

    if (shirtHeight >= (height - edge * 2 - logo) / 2 || scale <= 1) {
      return {
        scale,
        width,
        height,
        shirtBox: { x: edge, y: edge, width: width - edge * 2, height: Math.max(shirtHeight, 0) },
        draw: () => list.draw(edge, listTop)
      }
    }
  }
}

const layoutMulticolor = (ctx, items) => {
  const { multicolorColumnWidth, multicolorItemSpacing, multicolorShirtWidth, edge, gap } = shareCard
  const list = layoutList(ctx, items, 1, multicolorColumnWidth, multicolorItemSpacing)
  const scale = Math.min(
    (shareCard.height - edge * 2) / list.height,
    (shareCard.width - edge * 2 - multicolorShirtWidth) / (multicolorColumnWidth + gap)
  )
  const frame = getFrame(scale)
  const shift = (multicolorColumnWidth - list.width) / 2
  const listX = frame.width - frame.edge - multicolorColumnWidth + shift

  const top = frame.edge
  const bottom = frame.height - frame.edge
  const listTop = Math.min(Math.max((top + bottom - frame.logo - list.height) / 2, top), bottom - list.height)
  const space = bottom - frame.logo - top
  const itemsCenter = listTop + (shareCard.titleFont.lineHeight + multicolorItemSpacing + list.height) / 2
  const center = Math.min(Math.max(itemsCenter, top + space / 4), bottom - frame.logo - space / 4)
  const shirtHeight = 2 * Math.min(center - top, bottom - frame.logo - center)

  return {
    scale,
    width: frame.width,
    height: frame.height,
    shirtBox: {
      x: frame.edge + shift,
      y: center - shirtHeight / 2,
      width: listX - gap - frame.edge - shift,
      height: shirtHeight
    },
    draw: () => list.draw(listX, listTop)
  }
}

const createShareImage = async (pickers, type, locale) => {
  const canvas = document.createElement('canvas')
  canvas.width = shareCard.width
  canvas.height = shareCard.height
  const ctx = canvas.getContext('2d')
  const layout = (type === 'simple' ? layoutSimple : layoutMulticolor)(ctx, getShareItems(pickers, locale))

  const shirt = document.querySelector('.shirt')
  const shirtSize = fitShirt(shirt, layout.shirtBox)
  const shirtImage = await loadShirtImage(shirt, shirtSize, layout.scale)

  ctx.scale(layout.scale, layout.scale)
  ctx.fillStyle = shareCard.background
  ctx.fillRect(0, 0, layout.width, layout.height)
  const { x, y, width, height } = layout.shirtBox
  ctx.drawImage(
    shirtImage,
    x + (width - shirtSize.width) / 2,
    y + (height - shirtSize.height) / 2,
    shirtSize.width,
    shirtSize.height
  )
  layout.draw()
  drawLogo(ctx)

  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob(result => (result ? resolve(result) : reject(new Error('No image'))), 'image/png')
  )
  return new File([blob], `neule-art-${type}.png`, { type: 'image/png' })
}

const downloadFile = file => {
  const url = URL.createObjectURL(file)
  const link = createElement('a', { href: url, download: file.name })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

const setupShareImage = (pickers, type, locale) => {
  const button = document.getElementById('share-image')
  const fonts = loadShareFonts()
  let busy = false

  button.addEventListener('click', async () => {
    if (busy) return
    busy = true
    const { downloaded, failed } = button.dataset
    const { href } = window.location
    const showStatus = text => {
      if (window.location.href === href) setShareStatus(text)
    }
    setShareStatus('')

    const download = file => {
      downloadFile(file)
      showStatus(downloaded)
      window.umami?.track('Image shared', { type, language: locale, method: 'download' })
    }

    let file
    try {
      await fonts
      file = await createShareImage(pickers, type, locale)
    } catch {
      showStatus(failed)
      busy = false
      return
    }

    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
        window.umami?.track('Image shared', { type, language: locale, method: 'share' })
      } else {
        download(file)
      }
    } catch (error) {
      if (error?.name !== 'AbortError') download(file)
    } finally {
      busy = false
    }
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

  pickers.forEach(({ id }) => {
    replaceSelect(id)
    setupCombobox(id)
  })
  document.querySelector('.colors-form button[type="submit"]').hidden = true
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
  setupShare(type, locale)
  setupShareImage(pickers, type, locale)
}

setupPattern()
setupAvailabilityFilter()
