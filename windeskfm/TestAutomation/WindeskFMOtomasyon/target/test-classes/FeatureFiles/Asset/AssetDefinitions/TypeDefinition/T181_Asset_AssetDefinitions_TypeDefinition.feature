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
  Scenario: It checks whether the "Nominal Length" column can be added when the "Nominal Length" column is selected in the More Column menu

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage          |
      | moreColumnsButton           |
      | selectColumnDropdown        |
      | nominalLengthColumnCheckbox |

    Then TypeDefinition positive Successfully
      | nominalLengthColumn |
