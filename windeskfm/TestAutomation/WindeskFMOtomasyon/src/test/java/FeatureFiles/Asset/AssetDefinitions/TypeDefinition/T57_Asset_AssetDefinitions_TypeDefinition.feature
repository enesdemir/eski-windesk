Feature: View asset types

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  @SmokeTest @Regression
  Scenario: User should be able to see Types in the Type Definition

    Given Home Click WebElement
      | asset           |
      | assetDefinitions|

    And TypeDefinition Click WebElement
      | typeDefinitionPage |

    Then TypeDefinition positive Successfully
      | importButton |


