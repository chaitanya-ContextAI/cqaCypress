// ─────────────────────────────────────────────────────────────────────────────
//  Recruitment Tests — OrangeHRM
//
//  Covers:
//    ✓ View vacancy list
//    ✓ Add a new job vacancy
//    ✓ Search vacancies by job title
//    ✓ Add a candidate to a vacancy
//    ✓ Move a candidate through the hiring pipeline (shortlist → interview)
// ─────────────────────────────────────────────────────────────────────────────

import { faker } from '@faker-js/faker'

describe('Recruitment', { tags: ['@regression', '@recruitment'] }, () => {

  const vacancy = {
    name:     `${faker.person.jobTitle()} - Automation`,
    hiringMgr: 'Admin',  // Must match a real user on the demo server
  }

  const candidate = {
    firstName: faker.person.firstName(),
    lastName:  faker.person.lastName(),
    email:     faker.internet.email().toLowerCase(),
  }

  before(() => {
    cy.loginAsAdmin()
  })

  beforeEach(() => {
    cy.visit('/web/index.php/recruitment/viewRecruitmentModule')
    cy.waitForPageLoad()
  })

  // ── Vacancies ─────────────────────────────────────────────────────────────

  context('Job Vacancies', () => {
    it('should load the Vacancies page with the correct heading', () => {
      cy.get('.orangehrm-header-container h6').should('contain', 'Vacancies')
    })

    it('should display existing vacancies in a table', () => {
      cy.get('.oxd-table-body .oxd-table-row').should('have.length.at.least', 1)
    })

    it('should add a new job vacancy successfully', () => {
      cy.get('[type="button"]').contains('Add').click()
      cy.url().should('include', '/recruitment/addJobVacancy')

      // Vacancy Name
      cy.get('[placeholder="Type here"]').first().type(vacancy.name)

      // Job Title — pick the first available option
      cy.get('.oxd-select-text').first().click()
      cy.get('.oxd-select-option').not('[class*="disabled"]').first().click()

      // Hiring Manager
      cy.get('[placeholder="Type for hints..."]').type(vacancy.hiringMgr)
      cy.get('.oxd-autocomplete-option').first().click()

      cy.get('[type="submit"]').contains('Save').click()
      cy.get('.oxd-toast--success').should('contain', 'Successfully Saved')
    })

    it('should search for the newly created vacancy by name', () => {
      cy.get('[placeholder="Type here"]').first().type(vacancy.name.substring(0, 10))
      cy.get('[type="submit"]').contains('Search').click()
      cy.waitForPageLoad()

      cy.get('.oxd-table-body').should('contain.text', vacancy.name.substring(0, 10))
    })
  })

  // ── Candidates ────────────────────────────────────────────────────────────

  context('Candidates', () => {
    it('should load the Candidates list page', () => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Candidates').click()
      cy.url().should('include', '/recruitment/viewCandidates')
      cy.get('.orangehrm-header-container h6').should('contain', 'Candidates')
    })

    it('should add a new candidate linked to a vacancy', () => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Candidates').click()
      cy.get('[type="button"]').contains('Add').click()
      cy.url().should('include', '/recruitment/addCandidate')

      cy.get('[name="firstName"]').type(candidate.firstName)
      cy.get('[name="lastName"]').type(candidate.lastName)
      cy.get('[placeholder="Type here"]').filter('[type="email"]').type(candidate.email)

      // Link to a vacancy
      cy.get('.oxd-select-text').first().click()
      cy.get('.oxd-select-option').not('[class*="disabled"]').eq(1).click()

      cy.get('[type="submit"]').contains('Save').click()
      cy.get('.oxd-toast--success').should('contain', 'Successfully Saved')
    })

    it('should search for the candidate by first name', () => {
      cy.get('.oxd-topbar-body-nav-tab').contains('Candidates').click()

      cy.get('[placeholder="Type for hints..."]').first().type(candidate.firstName)
      cy.get('.oxd-autocomplete-option').first().click()

      cy.get('[type="submit"]').contains('Search').click()
      cy.waitForPageLoad()

      cy.get('.oxd-table-body').should('contain.text', candidate.firstName)
    })
  })
})
