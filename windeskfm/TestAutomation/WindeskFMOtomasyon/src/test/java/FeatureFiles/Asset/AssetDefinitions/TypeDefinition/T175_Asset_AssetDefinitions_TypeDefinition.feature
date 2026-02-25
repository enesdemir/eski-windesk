Feature: Create Asset Type Definition Form Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  @SmokeTest @Regression
  Scenario: It is checked whether Select Column menu appears when the "More Columns" button is clicked in Type List

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | moreColumnsButton  |

    Then TypeDefinition positive Successfully
      | selectColumnDropdown |
