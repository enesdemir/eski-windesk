Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: It checks whether pressing the Sort button next to column names in the Type List sorts Alphabetically.("Model Reference")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage     |
      | modelReferenceSort |

    Then TypeDefinition positive Successfully
      | sorted |

