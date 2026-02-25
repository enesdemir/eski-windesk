Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: When filtering button next to "User Name" in User List is clicked, it shows "Starts With, Ends With, Contains" options("User Name")

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage      |
      | userNameFilterBtn |
      | filterDropdown    |

    Then UserList positive Successfully
      | startsWithOpt |
