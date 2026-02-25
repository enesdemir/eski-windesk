Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Systems added from the Select Type menu under Export should be displayed and Exported by selecting them.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | exportButton       |
      | selectTypeDropdown |
      | selectTypeOption   |

    And TypeDefinition Click WebElement
      | submitExportButton |

    Then TypeDefinition positive Successfully
      | successMessage |





