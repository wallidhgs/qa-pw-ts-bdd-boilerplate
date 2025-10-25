Feature: N2Y Login Page
  As a user
  I want to be able to access the N2Y login page
  So that I can authenticate and access the platform

  Scenario: Successfully load the login page
    Given the user is on the "login" page
    Then the page displays the login form
