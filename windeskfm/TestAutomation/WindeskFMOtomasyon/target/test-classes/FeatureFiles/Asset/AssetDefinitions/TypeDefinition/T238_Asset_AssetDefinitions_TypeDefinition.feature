Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: It checks whether the types ending with text are listed when the Ends With button is pressed ("Model No")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition |
      | modelNoFilter  |
      | filterDropdown |
      | endsWith       |

    And TypeDefinition Enter WebElement
      | searchBox | <searchBox> |

    And TypeDefinition Click WebElement
      | applyButton |

    Then TypeDefinition positive Successfully
      | filtered |

    Examples:
      | searchBox |
      | test      |



