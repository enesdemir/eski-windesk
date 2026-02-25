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
  Scenario: It checks whether the type is cloned when Clone button is clicked.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage           |
      | threeDots                    |
      | clone                        |
      | createFromThisTemplateButton |

    Then TypeDefinition positive Successfully
      | successMessage |

