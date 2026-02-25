Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  @SmokeTest @Regression
  Scenario: Search box should be opened after clicking Global Search button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | globalSearchButton |

    Then UserList positive Successfully
      | searchInput |
