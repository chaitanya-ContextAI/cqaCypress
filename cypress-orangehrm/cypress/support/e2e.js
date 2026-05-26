// ─────────────────────────────────────────────────────────────────────────────
//  OrangeHRM Cypress Framework — Support Entry Point
//  Loaded automatically before every spec file.
// ─────────────────────────────────────────────────────────────────────────────

import 'cypress-mochawesome-reporter/register'

// ── Custom Command Modules ────────────────────────────────────────────────────
import './commands/authCommands'
import './commands/employeeCommands'
import './commands/leaveCommands'
import './commands/apiCommands'
import './commands/uiHelpers'

// ── Global Before / After Hooks ───────────────────────────────────────────────
beforeEach(() => {
  // Preserve session cookies between tests when cy.session() is not used
  Cypress.Cookies.preserveOnce('orangehrm')

  // Log the current test name for easier debugging in CI logs
  cy.log(`▶  ${Cypress.currentTest.titlePath.join(' › ')}`)
})

afterEach(function () {
  // Attach a screenshot to the report on failure (reporter plugin handles this
  // automatically, but we log a breadcrumb here for traceability)
  if (this.currentTest?.state === 'failed') {
    cy.log('❌ Test failed — screenshot captured automatically')
  }
})

// ── Uncaught Exception Handling ───────────────────────────────────────────────
// Prevents OrangeHRM's Angular/Vue errors from killing Cypress tests when the
// SUT emits non-critical JS exceptions.
Cypress.on('uncaught:exception', (err) => {
  // Known benign OrangeHRM errors — suppress them
  const ignoredPatterns = [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured',
    'NavigationDuplicated',
    'ChunkLoadError',
  ]
  const shouldIgnore = ignoredPatterns.some((p) => err.message.includes(p))
  return !shouldIgnore // returning false suppresses the failure
})
