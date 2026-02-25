Feature: Login Functionality

  @SmokeTest @Regression
  Scenario Outline: Login with unvalid username and password

    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | <username> |
      | password | <password> |
    And Home Click WebElement
      | signIn |
    Then Home positive unsuccessfully

    Examples:
      | username | password |
      | user1    | error    |
      | error    | 1234     |
      | error    | error    |
