Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  @SmokeTest @Regression
  Scenario: User should be able to close Global Search after clicking Exit button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage       |
      | globalSearchButton |
      | closeButton        |

    Then UserList positive Successfully
      | globalSearchButton |
