// ─────────────────────────────────────────────────────────────────────────────
//  Authentication Tests — OrangeHRM
//
//  Covers:
//    ✓ Successful login (Admin credentials)
//    ✓ Failed login — wrong password
//    ✓ Failed login — empty fields
//    ✓ Failed login — SQL injection attempt (security)
//    ✓ Logout flow
//    ✓ Session persistence after browser refresh
//    ✓ Forgot Password page navigation
// ─────────────────────────────────────────────────────────────────────────────

import LoginPage from '../../support/pages/LoginPage'
import DashboardPage from '../../support/pages/DashboardPage'

describe('Authentication', { tags: ['@smoke', '@regression', '@auth'] }, () => {

  beforeEach(() => {
    LoginPage.visit()
  })

  // ── Happy Path ────────────────────────────────────────────────────────────

  context('Successful Login', () => {
    it('should log in with valid admin credentials and land on the dashboard', () => {
      LoginPage
        .enterUsername(Cypress.env('adminUser'))
        .enterPassword(Cypress.env('adminPassword'))
        .clickLogin()

      DashboardPage.assertOnDashboard()

      // Verify top-level nav modules are rendered
      DashboardPage.assertModuleVisible('PIM')
      DashboardPage.assertModuleVisible('Leave')
      DashboardPage.assertModuleVisible('Admin')
    })

    it('should display the user name in the top-right dropdown after login', () => {
      LoginPage.login(Cypress.env('adminUser'), Cypress.env('adminPassword'))

      cy.get('.oxd-userdropdown-name').should('be.visible').and('not.be.empty')
    })
  })

  // ── Session Management ────────────────────────────────────────────────────

  context('Session Handling', () => {
    it('should persist the session after a browser refresh', () => {
      LoginPage.login(Cypress.env('adminUser'), Cypress.env('adminPassword'))
      DashboardPage.assertOnDashboard()

      cy.reload()
      cy.waitForPageLoad()

      // Should still be on dashboard — not kicked to login
      cy.url().should('include', '/dashboard')
    })

    it('should redirect unauthenticated users to the login page', () => {
      // Access a protected URL without logging in
      cy.visit('/web/index.php/pim/viewEmployeeList', { failOnStatusCode: false })
      cy.url().should('include', '/auth/login')
    })
  })

  // ── Negative Cases ────────────────────────────────────────────────────────

  context('Failed Login', () => {
    it('should show an error message for an incorrect password', () => {
      LoginPage.login(Cypress.env('adminUser'), 'wrongpassword123')

      LoginPage.assertErrorVisible('Invalid credentials')
      cy.url().should('include', '/auth/login')
    })

    it('should show an error message for a non-existent username', () => {
      LoginPage.login('nonexistent_user@test.com', Cypress.env('adminPassword'))

      LoginPage.assertErrorVisible('Invalid credentials')
    })

    it('should show required-field validation when both fields are empty', () => {
      LoginPage.clickLogin()

      cy.get('.oxd-input-field-error-message')
        .should('have.length.at.least', 1)
        .first()
        .should('contain', 'Required')
    })

    it('should show required-field validation when only username is filled', () => {
      LoginPage.enterUsername(Cypress.env('adminUser')).clickLogin()

      cy.get('.oxd-input-field-error-message').should('contain', 'Required')
    })

    it('should show required-field validation when only password is filled', () => {
      LoginPage.enterPassword(Cypress.env('adminPassword')).clickLogin()

      cy.get('.oxd-input-field-error-message').should('contain', 'Required')
    })
  })

  // ── Security ──────────────────────────────────────────────────────────────

  context('Security', () => {
    it('should not log in with a basic SQL injection payload in the username', () => {
      // This is a functional/security check — the app should return an error
      // and not crash or expose data.
      LoginPage.login("' OR '1'='1", 'anything')

      cy.url().should('include', '/auth/login')
      // Page should still be functional (no 500 or blank screen)
      LoginPage.loginButton.should('be.visible')
    })

    it('should not log in with XSS in the username field', () => {
      LoginPage.login('<script>alert(1)</script>', 'anything')

      cy.url().should('include', '/auth/login')
      LoginPage.assertErrorVisible('Invalid credentials')
    })
  })

  // ── Logout ────────────────────────────────────────────────────────────────

  context('Logout', () => {
    it('should log out and redirect to the login page', () => {
      LoginPage.login(Cypress.env('adminUser'), Cypress.env('adminPassword'))
      DashboardPage.assertOnDashboard()

      DashboardPage.logout()

      LoginPage.assertOnLoginPage()
    })

    it('should not be able to access protected pages after logout', () => {
      LoginPage.login(Cypress.env('adminUser'), Cypress.env('adminPassword'))
      DashboardPage.logout()

      cy.visit('/web/index.php/pim/viewEmployeeList', { failOnStatusCode: false })
      cy.url().should('include', '/auth/login')
    })
  })

  // ── Forgot Password ───────────────────────────────────────────────────────

  context('Forgot Password', () => {
    it('should navigate to the Forgot Password page when the link is clicked', () => {
      LoginPage.forgotPassword.click()
      cy.url().should('include', '/auth/requestPasswordResetCode')
      cy.get('h6').should('contain', 'Reset Password')
    })
  })
})
