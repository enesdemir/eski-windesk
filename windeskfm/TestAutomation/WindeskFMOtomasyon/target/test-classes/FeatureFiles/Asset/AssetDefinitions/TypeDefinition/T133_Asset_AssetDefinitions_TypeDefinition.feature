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
  Scenario: The form should close when the form cancel button is pressed.

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |
      | imagesTab         |
      | closeButton       |

    Then TypeDefinition positive Successfully
      | addButton |

