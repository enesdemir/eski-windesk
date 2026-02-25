Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: "10,25,50" options should be displayed when the drop down menu button is clicked to select the number of elements visible in the type list.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition |
      | pageDropdown   |

    Then TypeDefinition positive Successfully
      | tenPerPage        |
      | twentyFivePerPage |
      | fiftyPerPage      |



