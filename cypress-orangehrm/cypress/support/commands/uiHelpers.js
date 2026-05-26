// ─────────────────────────────────────────────────────────────────────────────
//  UI Helper Commands
//  Generic utilities for interacting with OrangeHRM's custom Vue components.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * cy.selectDropdown(label, option)
 * Finds an OXD select control by its visible label, opens it, and picks an option.
 *
 * @example cy.selectDropdown('Job Title', 'Software Engineer')
 */
Cypress.Commands.add('selectDropdown', (label, option) => {
  cy.contains('.oxd-label', label)
    .parents('.oxd-input-group')
    .find('.oxd-select-text')
    .click()
  cy.get('.oxd-select-option').contains(option).click()
})

/**
 * cy.fillDateInput(label, date)
 * Clears and fills an OXD date-picker field identified by label.
 *
 * @param {string} date - Format "yyyy-dd-mm"
 */
Cypress.Commands.add('fillDateInput', (label, date) => {
  cy.contains('.oxd-label', label)
    .parents('.oxd-input-group')
    .find('input[placeholder]')
    .clear()
    .type(date)
    .type('{enter}')
})

/**
 * cy.fillInput(label, value)
 * Fills a standard text input identified by its label.
 */
Cypress.Commands.add('fillInput', (label, value) => {
  cy.contains('.oxd-label', label)
    .parents('.oxd-input-group')
    .find('input')
    .clear()
    .type(value)
})

/**
 * cy.getTableRow(columnText)
 * Returns the table row that contains the given text in any cell.
 */
Cypress.Commands.add('getTableRow', (columnText) => {
  return cy.contains('.oxd-table-cell', columnText).parents('.oxd-table-row')
})

/**
 * cy.confirmDialog()
 * Clicks the primary confirm button in an OrangeHRM modal dialog.
 */
Cypress.Commands.add('confirmDialog', () => {
  cy.get('.orangehrm-modal-footer').find('[type="button"]').last().click()
})

/**
 * cy.dismissToast()
 * Waits for and dismisses the success/error toast notification.
 */
Cypress.Commands.add('dismissToast', () => {
  cy.get('.oxd-toast', { timeout: 8000 }).should('be.visible').then(($toast) => {
    cy.wrap($toast).find('.oxd-toast-close').click()
  })
})

/**
 * cy.waitForPageLoad()
 * Waits for loading spinners to disappear and the page to be interactive.
 */
Cypress.Commands.add('waitForPageLoad', () => {
  cy.get('.oxd-loading-spinner', { timeout: 15000 }).should('not.exist')
  cy.get('body').should('not.have.class', 'loading')
})

/**
 * cy.navigateTo(menuItem, subItem?)
 * Navigates using the left-hand main menu, optionally clicking a sub-menu item.
 *
 * @example cy.navigateTo('Admin', 'User Management')
 */
Cypress.Commands.add('navigateTo', (menuItem, subItem) => {
  cy.get('.oxd-main-menu-item--name').contains(menuItem).click()

  if (subItem) {
    cy.get('.oxd-topbar-body-nav-tab--selected .oxd-topbar-body-nav-tab-link')
      .should('be.visible')
    cy.get('.oxd-topbar-body-nav-tab').contains(subItem).click()
  }

  cy.waitForPageLoad()
})
