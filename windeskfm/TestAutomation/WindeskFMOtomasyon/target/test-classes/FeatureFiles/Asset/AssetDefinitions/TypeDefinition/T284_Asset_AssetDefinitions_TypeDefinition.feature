Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: The Select Type menu under Export should close when the Cancel button is clicked.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition |
      | addButton      |
      | documentsTab   |
      | chooseButton   |
      | file           |
      | deleteButton   |

    Then TypeDefinition positive Successfully
      | successMessage |



