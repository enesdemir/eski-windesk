Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  Scenario: Pressed the Choose Button under the Images Tab, the File Manager should open.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems      |
      | addButton    |
      | imagesTab    |
      | chooseImages |

    Then Systems positive Successfully
