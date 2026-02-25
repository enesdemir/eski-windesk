Feature: View asset components

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: User can view added asset components in the table

    Given Home Click WebElement
      | asset           |
      | assetComponents |

    Then AssetComponents positive Successfully
      | threeDots |


