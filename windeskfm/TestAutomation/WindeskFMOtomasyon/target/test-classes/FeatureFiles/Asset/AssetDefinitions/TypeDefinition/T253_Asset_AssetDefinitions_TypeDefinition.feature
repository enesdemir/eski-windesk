Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: Selecting the Number of elements that appear in the Type List, "25" elements should be displayed when "25" is clicked.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition    |
      | pageDropdown      |
      | twentyFivePerPage |


    Then TypeDefinition positive Successfully
      | displayedNumber |




