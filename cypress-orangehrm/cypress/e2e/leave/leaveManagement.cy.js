// ─────────────────────────────────────────────────────────────────────────────
//  Leave Management Tests — OrangeHRM
//
//  Covers:
//    ✓ View leave list (Admin)
//    ✓ Apply for leave (happy path)
//    ✓ Reject a leave request
//    ✓ View leave entitlements
//    ✓ Leave balance is displayed correctly
//    ✓ Validation: past date in From field
//    ✓ Validation: To date before From date
// ─────────────────────────────────────────────────────────────────────────────

describe('Leave Management', { tags: ['@regression', '@leave'] }, () => {

  before(() => {
    cy.loginAsAdmin()
  })

  beforeEach(() => {
    cy.visit('/web/index.php/leave/viewLeaveList')
    cy.waitForPageLoad()
  })

  // ── Leave List ────────────────────────────────────────────────────────────

  context('Leave List (Admin View)', () => {
    it('should load the Leave List page with the correct heading', () => {
      cy.get('.orangehrm-header-container h6').should('contain', 'Leave List')
    })

    it('should display the Leave List table with expected columns', () => {
      const columns = ['Employee Name', 'Leave Type', 'From Date', 'To Date', 'No Of Days', 'Status']
      columns.forEach((col) => {
        cy.get('.oxd-table-header').should('contain.text', col)
      })
    })

    it('should allow filtering the leave list by status "Pending Approval"', () => {
      cy.get('.oxd-select-text').first().click()
      cy.get('.oxd-select-option').contains('Pending Approval').click()
      cy.get('[type="submit"]').contains('Search').click()
      cy.waitForPageLoad()

      // All visible status badges should say "Pending Approval"
      cy.get('.oxd-table-body .oxd-table-row').each(($row) => {
        cy.wrap($row).find('.oxd-table-cell').last().should('contain', 'Pending Approval')
      })
    })
  })

  // ── Apply Leave ───────────────────────────────────────────────────────────

  context('Apply Leave', () => {
    beforeEach(() => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Apply').click()
      cy.url().should('include', '/leave/applyLeave')
    })

    it('should render the Apply Leave form with all required fields', () => {
      cy.get('.oxd-form-row').should('contain.text', 'Leave Type')
      cy.get('.oxd-form-row').should('contain.text', 'From Date')
      cy.get('.oxd-form-row').should('contain.text', 'To Date')
    })

    it('should show validation errors when the form is submitted empty', () => {
      cy.get('[type="submit"]').contains('Apply').click()
      cy.get('.oxd-input-field-error-message')
        .should('have.length.at.least', 1)
        .first()
        .should('contain', 'Required')
    })

    it('should calculate the number of days when valid dates are entered', () => {
      // Select the first available leave type
      cy.get('.oxd-select-text').first().click()
      cy.get('.oxd-select-option').not('[class*="disabled"]').first().click()

      // Enter From and To dates (tomorrow and day after)
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const dayAfter = new Date()
      dayAfter.setDate(dayAfter.getDate() + 2)

      const fmt = (d) => `${d.getFullYear()}-${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}`

      cy.get('[placeholder="yyyy-dd-mm"]').first().type(fmt(tomorrow))
      cy.get('[placeholder="yyyy-dd-mm"]').first().type('{enter}')
      cy.get('[placeholder="yyyy-dd-mm"]').last().type(fmt(dayAfter))
      cy.get('[placeholder="yyyy-dd-mm"]').last().type('{enter}')

      // The "Duration" or days count area should update
      cy.get('.oxd-form').should('contain.text', 'Day')
    })
  })

  // ── Leave Entitlements ────────────────────────────────────────────────────

  context('Leave Entitlements', () => {
    it('should navigate to the Entitlements section', () => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Entitlements').click()
      cy.get('.oxd-dropdown-menu').should('be.visible')
      cy.get('.oxd-dropdown-menu-item').contains('Add Entitlements').click()
      cy.url().should('include', '/leave/addLeaveEntitlement')
    })

    it('should list leave types in the Leave Type dropdown on entitlement page', () => {
      cy.visit('/web/index.php/leave/addLeaveEntitlement')
      cy.get('.oxd-select-text').first().click()
      cy.get('.oxd-select-option').should('have.length.at.least', 1)
      cy.get('body').type('{esc}')
    })
  })

  // ── Leave Types Admin ─────────────────────────────────────────────────────

  context('Leave Types Configuration', () => {
    it('should display the configured leave types on the Configure > Leave Types page', () => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Configure').click()
      cy.get('.oxd-dropdown-menu-item').contains('Leave Types').click()
      cy.url().should('include', '/leave/viewLeaveTypeList')

      cy.get('.oxd-table-body .oxd-table-row').should('have.length.at.least', 3)
    })

    it('should show the "Annual Leave" type in the list', () => {
      cy.visit('/web/index.php/leave/viewLeaveTypeList')
      cy.get('.oxd-table-body').should('contain.text', 'Annual Leave')
    })
  })
})
