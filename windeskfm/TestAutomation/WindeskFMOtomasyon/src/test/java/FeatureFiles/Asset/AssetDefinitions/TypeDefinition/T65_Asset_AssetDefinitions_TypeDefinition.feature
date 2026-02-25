Feature: Delete Type Definition

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  @SmokeTest @Regression
  Scenario: User should be able to Delete Type in the Type Definition

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | threeDots          |
      | deleteButton       |
      | yes                |

    Then TypeDefinition positive Successfully
      | successMessage |
