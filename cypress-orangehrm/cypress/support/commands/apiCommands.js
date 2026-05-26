// ─────────────────────────────────────────────────────────────────────────────
//  API Commands
//  Direct API helpers for fast test data setup / teardown.
//  These bypass the UI so specs stay focused on what they actually test.
// ─────────────────────────────────────────────────────────────────────────────

let _authToken = null

/**
 * cy.getAuthToken()
 * Fetches a Bearer token from the OrangeHRM REST API and caches it for the
 * current Cypress run. Returns a Cypress chainable resolving to the token string.
 */
Cypress.Commands.add('getAuthToken', () => {
  if (_authToken) return cy.wrap(_authToken)

  return cy
    .request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/auth/login`,
      body: {
        username: Cypress.env('adminUser'),
        password: Cypress.env('adminPassword'),
        clientId: 'api_oauth_id',
        clientSecret: 'oauth_secret',
        grantType: 'password',
      },
      failOnStatusCode: false,
    })
    .then((resp) => {
      if (resp.status === 200) {
        _authToken = resp.body.access_token
        return cy.wrap(_authToken)
      }
      // Fall back gracefully when the demo server doesn't support OAuth
      cy.log('⚠  API auth not available on this server — using cookie session')
      return cy.wrap(null)
    })
})

/**
 * cy.apiCreateEmployee(payload)
 * Creates an employee record via the REST API and returns its ID.
 *
 * @param {Object} payload
 * @param {string} payload.firstName
 * @param {string} payload.lastName
 * @param {string} [payload.employeeId]
 */
Cypress.Commands.add('apiCreateEmployee', (payload) => {
  cy.getAuthToken().then((token) => {
    const headers = token
      ? { Authorization: `Bearer ${token}` }
      : {}

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/pim/employees`,
      headers,
      body: {
        firstName: payload.firstName,
        lastName: payload.lastName,
        employeeId: payload.employeeId || '',
        middleName: payload.middleName || '',
      },
    }).then((resp) => {
      expect(resp.status).to.be.oneOf([200, 201])
      return cy.wrap(resp.body.data)
    })
  })
})

/**
 * cy.apiDeleteEmployee(empNumber)
 * Deletes an employee record by their internal employee number.
 */
Cypress.Commands.add('apiDeleteEmployee', (empNumber) => {
  cy.getAuthToken().then((token) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/pim/employees`,
      headers,
      body: { ids: [empNumber] },
      failOnStatusCode: false,
    })
  })
})

/**
 * cy.apiGetEmployeeList()
 * Returns an array of all employees from the API.
 */
Cypress.Commands.add('apiGetEmployeeList', () => {
  cy.getAuthToken().then((token) => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {}

    cy.request({
      method: 'GET',
      url: `${Cypress.env('apiUrl')}/pim/employees?limit=100&offset=0`,
      headers,
    }).its('body.data')
  })
})
