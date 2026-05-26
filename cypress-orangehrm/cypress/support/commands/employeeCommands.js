// ─────────────────────────────────────────────────────────────────────────────
//  Employee Commands
//  High-level helpers for PIM (People Information Management) operations.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * cy.navigateToPIM()
 * Opens the PIM module via the left-hand nav.
 */
Cypress.Commands.add('navigateToPIM', () => {
  cy.get('.oxd-main-menu-item').contains('PIM').click()
  cy.url().should('include', '/pim/viewEmployeeList')
  cy.get('.orangehrm-header-container').should('be.visible')
})

/**
 * cy.searchEmployee(searchParams)
 * Fills the employee search form and submits it.
 *
 * @param {Object} searchParams
 * @param {string} [searchParams.name]       - Employee name (partial match)
 * @param {string} [searchParams.employeeId] - Exact employee ID
 * @param {string} [searchParams.status]     - Employment status label
 */
Cypress.Commands.add('searchEmployee', ({ name, employeeId, status } = {}) => {
  cy.navigateToPIM()

  if (name) {
    cy.get('[placeholder="Type for hints..."]').first().type(name)
    cy.get('.oxd-autocomplete-option').first().click()
  }

  if (employeeId) {
    cy.get('[placeholder="Type here"]').first().type(employeeId)
  }

  if (status) {
    cy.get('.oxd-select-text').eq(1).click()
    cy.get('.oxd-select-option').contains(status).click()
  }

  cy.get('[type="submit"]').contains('Search').click()
  cy.get('.oxd-loading-spinner').should('not.exist')
})

/**
 * cy.addEmployee(employeeData)
 * Creates a new employee through the Add Employee form.
 *
 * @param {Object} employeeData
 * @param {string} employeeData.firstName
 * @param {string} [employeeData.middleName]
 * @param {string} employeeData.lastName
 * @param {string} [employeeData.employeeId]   - Leave blank to auto-generate
 * @param {boolean} [employeeData.createLogin] - Whether to create login credentials
 * @param {string} [employeeData.username]
 * @param {string} [employeeData.password]
 */
Cypress.Commands.add('addEmployee', (employeeData) => {
  cy.navigateToPIM()
  cy.get('[type="button"]').contains('Add').click()
  cy.url().should('include', '/pim/addEmployee')

  cy.get('[name="firstName"]').type(employeeData.firstName)

  if (employeeData.middleName) {
    cy.get('[name="middleName"]').type(employeeData.middleName)
  }

  cy.get('[name="lastName"]').type(employeeData.lastName)

  if (employeeData.employeeId) {
    // Clear the auto-generated ID and enter a specific one
    cy.get('[label="Employee Id"]').find('input').clear().type(employeeData.employeeId)
  }

  if (employeeData.createLogin) {
    cy.get('.oxd-switch-input').click() // toggle "Create Login Details"
    cy.get('[placeholder="Username"]').type(employeeData.username)
    cy.get('[placeholder="Password"]').type(employeeData.password)
    cy.get('[placeholder="Confirm Password"]').type(employeeData.password)
  }

  cy.get('[type="submit"]').contains('Save').click()
  cy.url().should('include', '/pim/viewPersonalDetails')
})

/**
 * cy.deleteEmployee(employeeName)
 * Searches for an employee and deletes them via the action menu.
 */
Cypress.Commands.add('deleteEmployee', (employeeName) => {
  cy.searchEmployee({ name: employeeName })
  cy.get('.oxd-table-row').contains(employeeName).parents('.oxd-table-row')
    .find('[title="Delete"]').click()
  cy.get('.orangehrm-modal-footer [type="button"]').contains('Yes, Delete').click()
  cy.get('.oxd-toast').should('contain', 'Successfully Deleted')
})
