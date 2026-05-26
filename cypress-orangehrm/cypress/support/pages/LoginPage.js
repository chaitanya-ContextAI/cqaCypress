// ─────────────────────────────────────────────────────────────────────────────
//  LoginPage — Page Object Model
// ─────────────────────────────────────────────────────────────────────────────

class LoginPage {
  // ── Selectors ───────────────────────────────────────────────────────────────
  get usernameInput()   { return cy.get('[name="username"]') }
  get passwordInput()   { return cy.get('[name="password"]') }
  get loginButton()     { return cy.get('[type="submit"]') }
  get errorAlert()      { return cy.get('.oxd-alert-content') }
  get logoImage()       { return cy.get('.orangehrm-login-logo img') }
  get forgotPassword()  { return cy.get('.orangehrm-login-forgot') }
  get pageTitle()       { return cy.get('h5.oxd-text') }

  // ── Actions ─────────────────────────────────────────────────────────────────

  visit() {
    cy.visit('/web/index.php/auth/login')
    this.logoImage.should('be.visible')
    return this
  }

  enterUsername(username) {
    this.usernameInput.clear().type(username)
    return this
  }

  enterPassword(password) {
    this.passwordInput.clear().type(password)
    return this
  }

  clickLogin() {
    this.loginButton.click()
    return this
  }

  /**
   * Full login action — chains username, password, and submit.
   */
  login(username, password) {
    return this
      .enterUsername(username)
      .enterPassword(password)
      .clickLogin()
  }

  // ── Assertions ───────────────────────────────────────────────────────────────

  assertOnLoginPage() {
    cy.url().should('include', '/auth/login')
    this.loginButton.should('be.visible')
    return this
  }

  assertErrorVisible(message) {
    this.errorAlert
      .should('be.visible')
      .and('contain.text', message)
    return this
  }

  assertLoginSuccess() {
    cy.url().should('include', '/dashboard')
    return this
  }
}

export default new LoginPage()
