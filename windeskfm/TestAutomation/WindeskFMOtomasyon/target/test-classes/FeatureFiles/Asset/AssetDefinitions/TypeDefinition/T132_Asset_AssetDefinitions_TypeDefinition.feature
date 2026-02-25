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
  Scenario: When Images Tab is pressed, Images Screen should be displayed.

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |
      | imagesTab          |

    Then TypeDefinition positive Successfully
      | chooseImages |

