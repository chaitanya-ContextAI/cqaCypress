// ─────────────────────────────────────────────────────────────────────────────
//  DashboardPage — Page Object Model
// ─────────────────────────────────────────────────────────────────────────────

class DashboardPage {
  // ── Selectors ───────────────────────────────────────────────────────────────
  get pageHeader()           { return cy.get('.oxd-topbar-header-title') }
  get mainMenuItems()        { return cy.get('.oxd-main-menu-item') }
  get userDropdown()         { return cy.get('.oxd-userdropdown-tab') }
  get logoutLink()           { return cy.get('.oxd-userdropdown-link').contains('Logout') }
  get timeAtWorkWidget()     { return cy.get('.oxd-grid-item').contains("Time at Work") }
  get myActionsWidget()      { return cy.get('.oxd-grid-item').contains("My Actions") }
  get quickLaunchWidget()    { return cy.get('.oxd-quick-launch') }
  get pendingLeaveCount()    { return cy.get('[data-v-widget="leave-approvals"]').find('.count') }
  get notificationBell()     { return cy.get('.oxd-topbar-header-userarea button').first() }
  get breadcrumb()           { return cy.get('.oxd-topbar-header-breadcrumb') }

  // ── Actions ─────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/web/index.php/dashboard/index')
    cy.waitForPageLoad()
    return this
  }

  navigateToModule(moduleName) {
    this.mainMenuItems.contains(moduleName).click()
    cy.waitForPageLoad()
    return this
  }

  logout() {
    this.userDropdown.click()
    this.logoutLink.click()
    cy.url().should('include', '/auth/login')
    return this
  }

  openUserProfile() {
    this.userDropdown.click()
    cy.get('.oxd-userdropdown-link').contains('My Info').click()
    return this
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  assertOnDashboard() {
    cy.url().should('include', '/dashboard')
    this.pageHeader.should('be.visible')
    return this
  }

  assertModuleVisible(moduleName) {
    this.mainMenuItems.contains(moduleName).should('be.visible')
    return this
  }

  assertQuickLaunchVisible() {
    this.quickLaunchWidget.should('be.visible')
    return this
  }
}

export default new DashboardPage()
