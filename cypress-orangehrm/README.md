# OrangeHRM Cypress Automation Framework

End-to-end test automation framework for [OrangeHRM](https://opensource-demo.orangehrmlive.com) built with **Cypress 13**, following the Page Object Model pattern and designed to be portable — including into no-code testing platforms.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [Getting Started](#getting-started)
4. [Running Tests](#running-tests)
5. [Framework Architecture](#framework-architecture)
6. [Writing Tests](#writing-tests)
7. [Custom Commands Reference](#custom-commands-reference)
8. [Test Tags](#test-tags)
9. [Environment Configuration](#environment-configuration)
10. [CI / CD](#ci--cd)
11. [Reporting](#reporting)

---

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Cypress | 13.x | Test runner & assertions |
| @faker-js/faker | 8.x | Randomised test data generation |
| cypress-mochawesome-reporter | 3.x | HTML test reports |
| ESLint + cypress plugin | 8.x | Code linting |
| GitHub Actions | — | CI pipeline |

---

## Project Structure

```
cypress-orangehrm/
├── .github/
│   └── workflows/
│       └── cypress.yml          # CI pipeline definition
├── cypress/
│   ├── config/
│   │   ├── staging.json         # Per-environment base URLs + credentials
│   │   └── production.json
│   ├── e2e/
│   │   ├── auth/
│   │   │   └── login.cy.js      # Authentication test suite (7 tests)
│   │   ├── dashboard/
│   │   │   └── dashboard.cy.js  # Dashboard widget & nav tests
│   │   ├── employees/
│   │   │   └── employeeManagement.cy.js  # PIM full CRUD (10 tests)
│   │   ├── leave/
│   │   │   └── leaveManagement.cy.js     # Leave module tests
│   │   └── recruitment/
│   │       └── recruitment.cy.js         # Vacancy & candidate tests
│   ├── fixtures/
│   │   ├── users.json           # Static test user accounts
│   │   └── employees.json       # Seed data for employee tests
│   ├── reports/                 # Generated — gitignored
│   └── support/
│       ├── commands/
│       │   ├── authCommands.js      # cy.login(), cy.logout(), cy.loginViaApi()
│       │   ├── employeeCommands.js  # cy.addEmployee(), cy.searchEmployee()
│       │   ├── leaveCommands.js     # cy.applyLeave(), cy.approveLeaveRequest()
│       │   ├── apiCommands.js       # cy.apiCreateEmployee(), cy.getAuthToken()
│       │   └── uiHelpers.js         # cy.selectDropdown(), cy.getTableRow()...
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── DashboardPage.js
│       │   └── EmployeeListPage.js
│       └── e2e.js               # Global hooks & command imports
├── .env.example
├── .gitignore
├── cypress.config.js
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js ≥ 18
- npm ≥ 9

### Installation

```bash
git clone https://github.com/your-org/orangehrm-cypress.git
cd orangehrm-cypress
npm install
```

### Configure environment

```bash
cp .env.example .env
# Edit .env with your target credentials
```

---

## Running Tests

```bash
# Open interactive Cypress UI
npm run cy:open

# Run all specs headlessly
npm run cy:run

# Run on a specific browser
npm run cy:run:chrome
npm run cy:run:firefox

# Run only smoke tests
npm run cy:run:smoke

# Run a specific module
npm run cy:run:auth
npm run cy:run:employees
npm run cy:run:leave
```

---

## Framework Architecture

### Page Object Model (POM)

Each page has a dedicated class under `cypress/support/pages/`. Pages expose:

- **Getters** — lazy element selectors (no actual DOM lookup until used)
- **Action methods** — `login()`, `clickAdd()`, `searchByName()` etc.
- **Assertion methods** — `assertOnDashboard()`, `assertErrorVisible()` etc.

```js
// Example: using the LoginPage POM
import LoginPage from '../../support/pages/LoginPage'

LoginPage.visit()
LoginPage.login('Admin', 'admin123')
LoginPage.assertLoginSuccess()
```

### Custom Commands

Frequently-used multi-step flows are encapsulated as Cypress commands so tests stay readable:

```js
// In any spec file:
cy.loginAsAdmin()                          // session-cached admin login
cy.addEmployee({ firstName, lastName })    // full add-employee UI flow
cy.applyLeave({ leaveType, fromDate, toDate })
cy.selectDropdown('Job Title', 'Software Engineer')
```

### Session Caching

`cy.login()` uses `cy.session()` to cache authentication state. Cypress replays the session snapshot on subsequent tests instead of re-running the full login UI — significantly faster in CI.

### API Layer

`apiCommands.js` provides REST API helpers for test data setup and teardown that bypass the UI. Use these in `before`/`after` hooks:

```js
before(() => cy.apiCreateEmployee({ firstName: 'Test', lastName: 'User' }))
after(() => cy.apiDeleteEmployee(empNumber))
```

---

## Writing Tests

### Minimal spec template

```js
import LoginPage from '../../support/pages/LoginPage'

describe('My Feature', { tags: ['@regression'] }, () => {

  before(() => cy.loginAsAdmin())

  it('should do something meaningful', () => {
    cy.navigateTo('PIM')
    cy.get('.oxd-table-body').should('be.visible')
  })
})
```

### Test data

- Use `@faker-js/faker` for dynamic data to avoid collisions between runs.
- Use `cypress/fixtures/` for stable reference data (user accounts, dropdown values).

```js
import { faker } from '@faker-js/faker'
const name = faker.person.firstName()
```

---

## Custom Commands Reference

| Command | Description |
|---------|-------------|
| `cy.login(user, pass)` | UI login with session caching |
| `cy.loginAsAdmin()` | Shorthand for admin login |
| `cy.loginViaApi(user, pass)` | API-based login (faster) |
| `cy.logout()` | Clicks Logout via the user menu |
| `cy.navigateToPIM()` | Opens the PIM module |
| `cy.searchEmployee({ name, employeeId })` | Fills and submits the search form |
| `cy.addEmployee(data)` | Fills and saves the Add Employee form |
| `cy.deleteEmployee(name)` | Searches + deletes an employee |
| `cy.navigateToLeave()` | Opens the Leave module |
| `cy.applyLeave(data)` | Fills and submits the Apply Leave form |
| `cy.approveLeaveRequest(name)` | Approves first pending request for employee |
| `cy.selectDropdown(label, option)` | Selects from an OXD dropdown by label |
| `cy.fillDateInput(label, date)` | Types into a date picker by label |
| `cy.fillInput(label, value)` | Types into a text input by label |
| `cy.getTableRow(text)` | Returns the table row containing text |
| `cy.confirmDialog()` | Clicks the primary confirm button in modals |
| `cy.waitForPageLoad()` | Waits for spinners to clear |
| `cy.navigateTo(menu, subItem?)` | Clicks menu item and optional sub-item |
| `cy.apiCreateEmployee(payload)` | Creates employee via REST API |
| `cy.apiDeleteEmployee(empNumber)` | Deletes employee via REST API |
| `cy.getAuthToken()` | Fetches + caches a Bearer token |

---

## Test Tags

Specs are tagged so you can run targeted subsets:

| Tag | Description |
|-----|-------------|
| `@smoke` | Critical path — runs on every PR |
| `@regression` | Full suite — runs nightly |
| `@auth` | Authentication tests only |
| `@employees` | PIM / employee tests only |
| `@leave` | Leave module tests only |
| `@recruitment` | Recruitment module tests only |
| `@dashboard` | Dashboard tests only |

```bash
# Run only smoke tests
cypress run --env tags=@smoke
```

---

## Environment Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `TEST_ENV` | `staging` | Loads `cypress/config/<TEST_ENV>.json` |
| `CYPRESS_adminUser` | `Admin` | Admin username |
| `CYPRESS_adminPassword` | `admin123` | Admin password |
| `CYPRESS_RECORD_KEY` | — | Cypress Cloud project key |

---

## CI / CD

The `.github/workflows/cypress.yml` pipeline:

- **On every PR:** Runs `@smoke` tests against Chrome.
- **Nightly (02:00 UTC):** Runs the full regression suite on Chrome + Firefox in parallel.
- Uploads HTML reports and screenshots as workflow artifacts (14-day retention).

---

## Reporting

Reports are generated by `cypress-mochawesome-reporter` into `cypress/reports/`.

```bash
# Open the latest HTML report
open cypress/reports/index.html
```

Each run produces:
- `index.html` — interactive report with charts, screenshots, and duration breakdowns
- `index.json` — machine-readable results for CI dashboards
- `screenshots/` — failure screenshots embedded in the report
- `videos/` — full test run recordings
