Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: Selecting the Number of elements that appear in the Type List, "50" elements should be displayed when "50" is clicked.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | pageDropdown   |
      | fiftyPerPage   |

    Then TypeDefinition positive Successfully




