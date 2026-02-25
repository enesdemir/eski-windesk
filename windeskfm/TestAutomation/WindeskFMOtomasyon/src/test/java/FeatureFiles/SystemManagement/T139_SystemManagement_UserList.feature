Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  Scenario: When dropdown menu button is clicked to select number of items visible in the User List, "10, 25, 50" options should be displayed

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | pageDropdown |

    Then UserList positive Successfully
      | pageOptions |
