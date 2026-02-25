Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: It checks whether the types starting with text are listed when the Starts With button is pressed ("Model Reference")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition       |
      | modelReferenceFilter |
      | filterDropdown       |
      | startsWith           |

    And TypeDefinition Enter WebElement
      | searchBox | <searchBox> |

    And TypeDefinition Click WebElement
      | applyButton |

    Then TypeDefinition positive Successfully
      | filtered |

    Examples:
      | searchBox |
      | test      |



