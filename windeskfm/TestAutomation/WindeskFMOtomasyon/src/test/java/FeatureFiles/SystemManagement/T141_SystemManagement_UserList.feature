Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  Scenario: When dropdown menu button is clicked to select 25, User should be able to see max 25 Users in User List

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | pageDropdown |
      | 25User       |

    Then UserList positive Successfully
      | userNumber |
