Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: The added file should be deleted by selecting a file in the file manager that opens when the choose button under the Documents tab is pressed.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems         |
      | addSystemButton |
      | documentsPage   |
      | chooseButton    |
      | fileManager     |
      | fileChosen      |
      | deleteButton    |

    Then Systems positive Successfully
      | dragDropMessage |
