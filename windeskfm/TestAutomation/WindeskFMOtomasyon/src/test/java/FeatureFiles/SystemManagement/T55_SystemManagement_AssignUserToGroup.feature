Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: User should be able to Assign Role to created users

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And AssignUserToGroup Click WebElement
      | assignUserToGroupPage |
      | selectGroupDropdown   |
      | selectGroupOption     |
      | userOption            |
      | assignUserButton      |

    Then AssignUserToGroup positive Successfully
      | userAssigned |
