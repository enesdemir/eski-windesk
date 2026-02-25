Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: It checks whether the types containing text are listed when the Contains button is pressed ("Sap Code")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition |
      | sapCodeFilter  |
      | filterDropdown |
      | contains       |

    And TypeDefinition Enter WebElement
      | searchBox | <searchBox> |

    And TypeDefinition Click WebElement
      | applyButton |

    Then TypeDefinition positive Successfully
      | filtered |

    Examples:
      | searchBox |
      | test      |



