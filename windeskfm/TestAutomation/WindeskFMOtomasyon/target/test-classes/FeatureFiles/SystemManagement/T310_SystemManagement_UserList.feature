Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: When filtering button next to "Name" in User List is clicked, it shows "Starts With, Ends With, Contains" options("Name")

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage   |
      | NameFilterBtn  |
      | filterDropdown |

    Then UserList positive Successfully
      | startsWithOpt |
