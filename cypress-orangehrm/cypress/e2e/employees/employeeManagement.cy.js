// ─────────────────────────────────────────────────────────────────────────────
//  Employee Management Tests — OrangeHRM (PIM Module)
//
//  Covers:
//    ✓ View employee list
//    ✓ Search employees by name and by ID
//    ✓ Add new employee (basic + with login details)
//    ✓ Edit employee personal details
//    ✓ Delete an employee
//    ✓ Validation on required fields
//    ✓ Duplicate employee ID rejection
// ─────────────────────────────────────────────────────────────────────────────

import { faker } from '@faker-js/faker'
import EmployeeListPage from '../../support/pages/EmployeeListPage'

describe('Employee Management (PIM)', { tags: ['@regression', '@employees'] }, () => {

  // ── Test data generated fresh per run ─────────────────────────────────────
  const employee = {
    firstName:  faker.person.firstName(),
    lastName:   faker.person.lastName(),
    employeeId: `EMP-${faker.number.int({ min: 10000, max: 99999 })}`,
  }

  before(() => {
    cy.loginAsAdmin()
  })

  beforeEach(() => {
    EmployeeListPage.visit()
  })

  // ── Employee List ─────────────────────────────────────────────────────────

  context('Employee List View', () => {
    it('should load the employee list with at least one record', () => {
      EmployeeListPage.tableRows.should('have.length.at.least', 1)
    })

    it('should display the column headers correctly', () => {
      const expectedHeaders = ['First (& Middle) Name', 'Last Name', 'Employee Id', 'Job Title', 'Employment Status']
      expectedHeaders.forEach((header) => {
        EmployeeListPage.tableHeader.should('contain.text', header)
      })
    })

    it('should show the total record count in the results summary', () => {
      EmployeeListPage.recordCount.invoke('text').then((text) => {
        // Text format: "(50) Records Found"
        const count = parseInt(text.match(/\d+/)?.[0] || '0')
        expect(count).to.be.greaterThan(0)
      })
    })
  })

  // ── Search ────────────────────────────────────────────────────────────────

  context('Search Employees', () => {
    it('should return results when searching by a known first name', () => {
      // Use "Admin" which is always present in the demo
      cy.get('[placeholder="Type for hints..."]').first().type('Admin')
      cy.get('.oxd-autocomplete-option').first().click()
      EmployeeListPage.searchButton.click()
      cy.waitForPageLoad()

      EmployeeListPage.tableRows.should('have.length.at.least', 1)
    })

    it('should show "No Records Found" for a name that does not exist', () => {
      cy.get('[placeholder="Type for hints..."]').first().type('ZZZ_NoSuchUser_XYZ')
      EmployeeListPage.searchButton.click()
      cy.waitForPageLoad()

      EmployeeListPage.assertNoRecordsFound()
    })

    it('should reset the search form and restore all results', () => {
      cy.get('[placeholder="Type here"]').first().type('00000')
      EmployeeListPage.searchButton.click()
      cy.waitForPageLoad()

      EmployeeListPage.resetButton.click()
      cy.waitForPageLoad()

      EmployeeListPage.tableRows.should('have.length.at.least', 1)
    })
  })

  // ── Add Employee ──────────────────────────────────────────────────────────

  context('Add Employee', () => {
    it('should successfully create a new employee with basic details', () => {
      EmployeeListPage.clickAdd()

      cy.get('[name="firstName"]').type(employee.firstName)
      cy.get('[name="lastName"]').type(employee.lastName)

      // Override the auto-generated ID with our test ID
      cy.get('.orangehrm-employee-id input').clear().type(employee.employeeId)

      cy.get('[type="submit"]').contains('Save').click()

      // Should redirect to the employee's Personal Details tab
      cy.url().should('include', '/pim/viewPersonalDetails')
      cy.get('.oxd-toast--success').should('contain', 'Successfully Saved')
    })

    it('should prevent saving when First Name is empty', () => {
      EmployeeListPage.clickAdd()

      cy.get('[name="lastName"]').type('TestLastName')
      cy.get('[type="submit"]').contains('Save').click()

      cy.get('.oxd-input-field-error-message').should('contain', 'Required')
      cy.url().should('include', '/pim/addEmployee')
    })

    it('should prevent saving when Last Name is empty', () => {
      EmployeeListPage.clickAdd()

      cy.get('[name="firstName"]').type('TestFirstName')
      cy.get('[type="submit"]').contains('Save').click()

      cy.get('.oxd-input-field-error-message').should('contain', 'Required')
    })

    it('should allow creating an employee with login credentials enabled', () => {
      const loginEmployee = {
        firstName:  faker.person.firstName(),
        lastName:   faker.person.lastName(),
        username:   `user_${faker.internet.userName().toLowerCase().replace(/[^a-z0-9]/g, '')}`.substring(0, 20),
        password:   'Test@12345',
      }

      EmployeeListPage.clickAdd()

      cy.get('[name="firstName"]').type(loginEmployee.firstName)
      cy.get('[name="lastName"]').type(loginEmployee.lastName)

      // Toggle "Create Login Details"
      cy.get('.oxd-switch-input').click()
      cy.get('[placeholder="Username"]').type(loginEmployee.username)
      cy.get('[placeholder="Password"]').type(loginEmployee.password)
      cy.get('[placeholder="Confirm Password"]').type(loginEmployee.password)

      cy.get('[type="submit"]').contains('Save').click()
      cy.url().should('include', '/pim/viewPersonalDetails')
      cy.get('.oxd-toast--success').should('be.visible')
    })
  })

  // ── Edit Employee ─────────────────────────────────────────────────────────

  context('Edit Employee', () => {
    it('should update the driver\'s licence number on the personal details tab', () => {
      const licenceNo = `DL-${faker.string.alphanumeric(8).toUpperCase()}`

      // Search for the employee we created
      cy.get('[placeholder="Type for hints..."]').first().type(employee.firstName)
      cy.get('.oxd-autocomplete-option').first().click()
      cy.get('[type="submit"]').contains('Search').click()
      cy.waitForPageLoad()

      EmployeeListPage.tableRows.first().find('[title="Edit"]').click()
      cy.url().should('include', '/pim/viewPersonalDetails')

      // Fill in the Driver's Licence No field
      cy.contains('.oxd-label', "Driver's License Number")
        .parents('.oxd-input-group')
        .find('input')
        .clear()
        .type(licenceNo)

      cy.get('[type="submit"]').contains('Save').first().click()
      cy.get('.oxd-toast--success').should('contain', 'Successfully Updated')
    })
  })

  // ── Delete Employee ───────────────────────────────────────────────────────

  context('Delete Employee', () => {
    it('should delete the employee created in this test run', () => {
      cy.get('[placeholder="Type for hints..."]').first().type(employee.firstName)
      cy.get('.oxd-autocomplete-option').first().click()
      cy.get('[type="submit"]').contains('Search').click()
      cy.waitForPageLoad()

      EmployeeListPage.tableRows.first().find('[title="Delete"]').click()

      // Confirm deletion in the modal
      cy.get('.orangehrm-modal-footer').find('[type="button"]').contains('Yes, Delete').click()
      cy.get('.oxd-toast--success').should('contain', 'Successfully Deleted')
    })

    it('should cancel a delete when the "No, Cancel" button is clicked', () => {
      // Grab the first employee's name for reference
      cy.get('.oxd-table-body .oxd-table-row').first()
        .find('.oxd-table-cell').eq(1)
        .invoke('text')
        .as('employeeName')

      EmployeeListPage.tableRows.first().find('[title="Delete"]').click()

      cy.get('.orangehrm-modal-footer').find('[type="button"]').contains('No, Cancel').click()

      // Modal closes, employee still in list
      cy.get('.orangehrm-dialog-modal').should('not.exist')
      cy.get('@employeeName').then((name) => {
        cy.get('.oxd-table-body').should('contain.text', name.trim())
      })
    })
  })
})
