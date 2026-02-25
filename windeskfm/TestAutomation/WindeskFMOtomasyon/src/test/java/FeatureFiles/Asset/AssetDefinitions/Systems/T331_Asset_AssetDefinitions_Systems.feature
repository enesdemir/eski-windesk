Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Pressed the Choose Button under the Documents Tab, the File Manager should open.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems         |
      | addSystemButton |
      | documentsPage   |
      | chooseButton    |

    Then Systems positive Successfully
      | fileManager |
