Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: When the Upload button on the Import Type form is pressed, the file should be successfully added to the system

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition   |
      | importButton     |
      | selectFileButton |
      | file             |
      | uploadButton     |

    Then TypeDefinition positive Successfully
      | successMessage |




