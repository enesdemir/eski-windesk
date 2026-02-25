Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: Users should be listed when Assign Users to Group button is clicked

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And AssignUserToGroup Click WebElement
      | assignUserToGroupPage |
      | selectGroupDropdown   |
      | selectGroupOption     |

    Then AssignUserToGroup positive Successfully
      | userOption |


