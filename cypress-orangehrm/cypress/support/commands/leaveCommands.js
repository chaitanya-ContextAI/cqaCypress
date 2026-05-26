// ─────────────────────────────────────────────────────────────────────────────
//  Leave Commands
//  Helpers for the Leave module (apply, approve, reject, view entitlements).
// ─────────────────────────────────────────────────────────────────────────────

/**
 * cy.navigateToLeave()
 */
Cypress.Commands.add('navigateToLeave', () => {
  cy.get('.oxd-main-menu-item').contains('Leave').click()
  cy.url().should('include', '/leave/viewLeaveList')
})

/**
 * cy.applyLeave(leaveData)
 * Fills and submits the Apply Leave form.
 *
 * @param {Object} leaveData
 * @param {string} leaveData.leaveType   - e.g. "Annual Leave"
 * @param {string} leaveData.fromDate    - "YYYY-MM-DD"
 * @param {string} leaveData.toDate      - "YYYY-MM-DD"
 * @param {string} [leaveData.comment]
 */
Cypress.Commands.add('applyLeave', ({ leaveType, fromDate, toDate, comment }) => {
  cy.navigateToLeave()
  cy.get('.oxd-topbar-body-nav-tab').contains('Apply').click()
  cy.url().should('include', '/leave/applyLeave')

  // Select Leave Type
  cy.get('.oxd-select-text').first().click()
  cy.get('.oxd-select-option').contains(leaveType).click()

  // From Date
  cy.get('[placeholder="yyyy-dd-mm"]').first().clear().type(fromDate)
  cy.get('[placeholder="yyyy-dd-mm"]').first().type('{enter}')

  // To Date
  cy.get('[placeholder="yyyy-dd-mm"]').last().clear().type(toDate)
  cy.get('[placeholder="yyyy-dd-mm"]').last().type('{enter}')

  if (comment) {
    cy.get('textarea[placeholder="Type here"]').type(comment)
  }

  cy.get('[type="submit"]').contains('Apply').click()
  cy.get('.oxd-toast--success').should('be.visible')
})

/**
 * cy.approveLeaveRequest(employeeName)
 * Approves the first pending leave request for the given employee.
 */
Cypress.Commands.add('approveLeaveRequest', (employeeName) => {
  cy.navigateToLeave()
  cy.get('.oxd-topbar-body-nav-tab').contains('Leave List').click()

  cy.get('[placeholder="Type for hints..."]').type(employeeName)
  cy.get('.oxd-autocomplete-option').first().click()
  cy.get('[type="submit"]').contains('Search').click()

  cy.get('.oxd-table-row').first().find('[title="Approve"]').click()
  cy.get('.oxd-toast--success').should('be.visible')
})
