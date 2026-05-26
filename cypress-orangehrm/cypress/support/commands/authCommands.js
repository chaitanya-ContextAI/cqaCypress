// ─────────────────────────────────────────────────────────────────────────────
//  Auth Commands
//  Reusable login / logout helpers used across all test suites.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * cy.login(username, password)
 * Logs in via the UI. Uses cy.session() to cache credentials between tests
 * in the same run — avoids repeating the full login flow every time.
 */
Cypress.Commands.add('login', (username, password) => {
  const user = username || Cypress.env('adminUser')
  const pass = password || Cypress.env('adminPassword')

  cy.session(
    [user, pass],
    () => {
      cy.visit('/web/index.php/auth/login')
      cy.get('[name="username"]').should('be.visible').clear().type(user)
      cy.get('[name="password"]').clear().type(pass)
      cy.get('[type="submit"]').click()

      // Wait for the dashboard to confirm we are logged in
      cy.url().should('include', '/dashboard')
      cy.get('.oxd-topbar-header-title').should('be.visible')
    },
    {
      validate() {
        // Re-validate the session is still alive by checking a protected URL
        cy.request({
          url: '/web/index.php/dashboard/index',
          failOnStatusCode: false,
        }).its('status').should('eq', 200)
      },
    }
  )
})

/**
 * cy.loginAsAdmin()
 * Convenience wrapper that logs in with the configured admin credentials.
 */
Cypress.Commands.add('loginAsAdmin', () => {
  cy.login(Cypress.env('adminUser'), Cypress.env('adminPassword'))
})

/**
 * cy.logout()
 * Logs out via the top-right user menu.
 */
Cypress.Commands.add('logout', () => {
  cy.get('.oxd-userdropdown-tab').click()
  cy.get('.oxd-userdropdown-link').contains('Logout').click()
  cy.url().should('include', '/auth/login')
})

/**
 * cy.loginViaApi(username, password)
 * Bypasses the UI entirely — logs in via the REST API and sets the cookie.
 * Use this when you need to set up state quickly before testing non-auth flows.
 */
Cypress.Commands.add('loginViaApi', (username, password) => {
  const user = username || Cypress.env('adminUser')
  const pass = password || Cypress.env('adminPassword')

  cy.request({
    method: 'POST',
    url: '/web/index.php/auth/validate',
    form: true,
    body: {
      txtUsername: user,
      txtPassword: pass,
      hdnUserRoleId: '',
      hdnWhichUserRole: 0,
      btnLogin: 'LOGIN',
    },
  }).then((resp) => {
    expect(resp.status).to.eq(200)
  })

  cy.visit('/web/index.php/dashboard/index')
})
