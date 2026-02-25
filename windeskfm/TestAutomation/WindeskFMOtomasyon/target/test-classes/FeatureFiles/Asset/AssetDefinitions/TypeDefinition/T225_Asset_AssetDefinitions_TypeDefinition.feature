Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: It checks whether pressing the Filter button next to column names in the Type List shows "Starts With, Ends With, Contains" options("Model Reference")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition       |
      | modelReferenceFilter |
      | filterDropdown       |

    Then TypeDefinition positive Successfully
      | startsWith |
      | endsWith   |
      | contains   |

