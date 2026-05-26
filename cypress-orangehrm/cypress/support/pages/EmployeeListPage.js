// ─────────────────────────────────────────────────────────────────────────────
//  EmployeeListPage — Page Object Model
// ─────────────────────────────────────────────────────────────────────────────

class EmployeeListPage {
  // ── Selectors ───────────────────────────────────────────────────────────────
  get addButton()             { return cy.get('[type="button"]').contains('Add') }
  get searchButton()          { return cy.get('[type="submit"]').contains('Search') }
  get resetButton()           { return cy.get('[type="reset"]').contains('Reset') }
  get employeeNameInput()     { return cy.get('[placeholder="Type for hints..."]').first() }
  get employeeIdInput()       { return cy.get('[placeholder="Type here"]').first() }
  get tableRows()             { return cy.get('.oxd-table-body .oxd-table-row') }
  get tableHeader()           { return cy.get('.oxd-table-header') }
  get recordCount()           { return cy.get('.orangehrm-horizontal-padding span').first() }
  get noRecordsMessage()      { return cy.get('.oxd-table-card').contains('No Records Found') }
  get loadingSpinner()        { return cy.get('.oxd-loading-spinner') }

  // ── Actions ─────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/web/index.php/pim/viewEmployeeList')
    cy.waitForPageLoad()
    return this
  }

  clickAdd() {
    this.addButton.click()
    cy.url().should('include', '/pim/addEmployee')
    return this
  }

  searchByName(name) {
    this.employeeNameInput.type(name)
    cy.get('.oxd-autocomplete-option').first().click()
    this.searchButton.click()
    cy.waitForPageLoad()
    return this
  }

  searchById(employeeId) {
    this.employeeIdInput.type(employeeId)
    this.searchButton.click()
    cy.waitForPageLoad()
    return this
  }

  resetSearch() {
    this.resetButton.click()
    cy.waitForPageLoad()
    return this
  }

  getRowByName(name) {
    return this.tableRows.filter(`:contains("${name}")`)
  }

  clickEditForEmployee(name) {
    this.getRowByName(name).find('[title="Edit"]').click()
    return this
  }

  clickDeleteForEmployee(name) {
    this.getRowByName(name).find('[title="Delete"]').click()
    return this
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  assertEmployeeVisible(name) {
    this.tableRows.should('contain.text', name)
    return this
  }

  assertEmployeeNotVisible(name) {
    cy.get('.oxd-table-body').should('not.contain.text', name)
    return this
  }

  assertRecordCountIs(count) {
    this.recordCount.should('contain', `(${count})`)
    return this
  }

  assertNoRecordsFound() {
    this.noRecordsMessage.should('be.visible')
    return this
  }
}

export default new EmployeeListPage()
