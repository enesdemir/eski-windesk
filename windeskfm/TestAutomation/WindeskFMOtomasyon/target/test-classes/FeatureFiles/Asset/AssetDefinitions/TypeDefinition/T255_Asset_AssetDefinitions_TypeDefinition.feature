Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  @SmokeTest @Regression
  Scenario: When the Import button is clicked, the Import Type form should appear.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | importButton   |

    Then TypeDefinition positive Successfully
      | selectFileButton |




