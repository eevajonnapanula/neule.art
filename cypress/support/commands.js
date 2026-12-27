const colorOptions = require('../../_data/colorOptions.json')
const translations = require('../../_data/translations.json')

Cypress.Commands.add('pickColor', (id, value) => {
  cy.get(`#${id}`).click()
  cy.get(`#${id}-${value}`).click()
})

Cypress.Commands.add('shouldHaveColor', (id, value) => {
  const rgb = value
    .match(/../g)
    .map(part => parseInt(part, 16))
    .join(', ')

  cy.get(`#${id}`).siblings('select').should('have.value', value)
  cy.get(`#${id} > .color-swatch`).should('have.css', 'background-color', `rgb(${rgb})`)
  cy.get(`#${id}-listbox [aria-selected="true"]`)
    .should('have.length', 1)
    .and('have.attr', 'data-value', value)
    .invoke('text')
    .then(text => cy.get(`#${id}`).should('have.text', text))
})

Cypress.Commands.add('selectsHaveCorrectValues', (key, params) => {
  colorOptions[key].forEach(color => {
    // params[color.queryKey] should be usable with other ways as well
    cy.shouldHaveColor(color.identifier, params[color.queryKey])
  })
})

Cypress.Commands.add('selectsMatchParams', key => {
  cy.location('search').should('not.be.empty')
  cy.location('search').then($loc => {
    const params = Object.fromEntries(
      $loc
        .substring(1)
        .split('&')
        .map(item => item.split('='))
    )

    cy.selectsHaveCorrectValues(key, params)
  })
})

Cypress.Commands.add('checkAccessibility', url => {
  cy.visit(url)
  cy.injectAxe()
  cy.checkA11y()
})
