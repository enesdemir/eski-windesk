Feature: Login Functionality

  @SmokeTest @Regression
  Scenario Outline: Login with valid email and password

    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | <username> |
      | password | <password> |
    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

    Examples:
      | username                   | password |
      | test@signumtte.com         | 1234     |
      | user1@gmail.com            | user1    |
      | gokhan.kamer@signumtte.com | 1234     |