Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: It checks whether pressing the Sort button next to column names in the Type List sorts Alphabetically.("Super Set")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition |
      | superSetSort   |

    Then TypeDefinition positive Successfully
      | sorted |

