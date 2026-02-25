Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Systems added from the Select System menu under Export should be displayed and Exported by selecting them.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems               |
      | exportButton          |
      | selectSystemsDropdown |
      | SelectSystemsOption   |
      | selectSystemsDropdown |
      | exportButton          |

    Then Systems positive Successfully
      | successMessage |