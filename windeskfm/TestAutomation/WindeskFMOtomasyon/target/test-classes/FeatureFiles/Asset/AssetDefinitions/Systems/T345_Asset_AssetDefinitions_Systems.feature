Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: The Select System menu under Export should close when the Cancel button is clicked

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systemsPage           |
      | exportButton          |
      | selectSystemsDropdown |
      | cancelButton          |

    Then Systems positive Successfully
      | exportButton |