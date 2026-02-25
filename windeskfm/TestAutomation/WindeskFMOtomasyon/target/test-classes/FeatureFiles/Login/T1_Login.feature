Feature: Login Functionality

  @SmokeTest @Regression
  Scenario Outline: Login with valid username and password

    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | <username> |
      | password | <password> |
    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


    Examples:
      | username     | password |
      | user1        | user1    |




