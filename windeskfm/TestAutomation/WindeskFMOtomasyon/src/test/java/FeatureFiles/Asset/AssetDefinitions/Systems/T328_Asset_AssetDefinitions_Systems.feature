Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Pressed the Choose Button under the Images Tab, must be possible to See the File added by selecting it in the File Manager that opens.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems         |
      | addSystemButton |
      | imagesPage      |
      | chooseButton    |
      | fileManager     |
      | fileChosen      |


    Then Systems positive Successfully
      | fileAdded |