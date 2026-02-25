Feature: Create New Task

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  @SmokeTest @Regression
  Scenario: In WO Form, when 'Assign to Other User' button that creates action on form is clicked, user list displayed, and selection made to assign WO to a different user

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder          |
      | assignOtherUserBtn |
      | userSelection      |

    Then MyWorkList positive Successfully
      | successMessage |
