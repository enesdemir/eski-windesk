Feature: Delete asset components

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: User should be able to delete components

    Given Home Click WebElement
      | asset           |
      | assetComponents |

    And AssetComponents Click WebElement
      | threeDots    |
      | deleteButton |
      | yes          |

    Then AssetComponents positive Successfully
      | successMessage |


