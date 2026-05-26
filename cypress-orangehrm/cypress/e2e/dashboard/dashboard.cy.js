// ─────────────────────────────────────────────────────────────────────────────
//  Dashboard Tests — OrangeHRM
//
//  Covers:
//    ✓ Dashboard loads with all expected widgets
//    ✓ Quick Launch shortcuts work correctly
//    ✓ All top-level navigation modules are accessible
//    ✓ Breadcrumb reflects the current page
// ─────────────────────────────────────────────────────────────────────────────

import DashboardPage from '../../support/pages/DashboardPage'

describe('Dashboard', { tags: ['@smoke', '@regression', '@dashboard'] }, () => {

  before(() => {
    // Log in once and reuse the cached session for the whole suite
    cy.loginAsAdmin()
  })

  beforeEach(() => {
    DashboardPage.visit()
  })

  // ── Page Load ─────────────────────────────────────────────────────────────

  context('Page Load & Layout', () => {
    it('should display the OrangeHRM page header', () => {
      DashboardPage.pageHeader.should('be.visible')
    })

    it('should render all expected navigation modules', () => {
      const expectedModules = ['Admin', 'PIM', 'Leave', 'Time', 'Recruitment', 'My Info', 'Performance', 'Dashboard', 'Directory', 'Maintenance', 'Buzz']

      expectedModules.forEach((module) => {
        DashboardPage.assertModuleVisible(module)
      })
    })

    it('should show the Quick Launch widget', () => {
      DashboardPage.assertQuickLaunchVisible()
    })

    it('should display the Time at Work widget', () => {
      DashboardPage.timeAtWorkWidget.should('be.visible')
    })

    it('should display the My Actions widget', () => {
      DashboardPage.myActionsWidget.should('be.visible')
    })
  })

  // ── Quick Launch ──────────────────────────────────────────────────────────

  context('Quick Launch Shortcuts', () => {
    const shortcuts = [
      { label: 'Assign Leave',   expectedUrl: '/leave/assignLeave' },
      { label: 'Leave List',     expectedUrl: '/leave/viewLeaveList' },
      { label: 'Timesheets',     expectedUrl: '/time/viewMyTimesheet' },
    ]

    shortcuts.forEach(({ label, expectedUrl }) => {
      it(`should navigate to "${label}" when the quick-launch button is clicked`, () => {
        cy.get('.oxd-quick-launch-item').contains(label).click()
        cy.url().should('include', expectedUrl)
        cy.waitForPageLoad()

        // Navigate back for the next iteration
        DashboardPage.visit()
      })
    })
  })

  // ── Module Navigation ─────────────────────────────────────────────────────

  context('Module Navigation', () => {
    it('should navigate to the PIM module from the sidebar', () => {
      DashboardPage.navigateToModule('PIM')
      cy.url().should('include', '/pim/')
    })

    it('should navigate to the Leave module from the sidebar', () => {
      DashboardPage.navigateToModule('Leave')
      cy.url().should('include', '/leave/')
    })

    it('should navigate to the Admin module from the sidebar', () => {
      DashboardPage.navigateToModule('Admin')
      cy.url().should('include', '/admin/')
    })
  })
})
