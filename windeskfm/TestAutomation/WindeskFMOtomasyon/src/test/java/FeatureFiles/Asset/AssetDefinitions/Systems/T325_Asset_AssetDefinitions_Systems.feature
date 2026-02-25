Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  @SmokeTest @Regression
  Scenario: When Images Tab is pressed, Images Screen should be displayed.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systemsPage |
      | addButton   |
      | imagesTab  |

    Then Systems positive Successfully
      | chooseImages |


