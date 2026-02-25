Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Pressing the Choose Button under the Documents Tab, it must be possible to Add a File by selecting it in the File Manager that opens.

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


    Then Systems positive Successfully
      | fileAdded |