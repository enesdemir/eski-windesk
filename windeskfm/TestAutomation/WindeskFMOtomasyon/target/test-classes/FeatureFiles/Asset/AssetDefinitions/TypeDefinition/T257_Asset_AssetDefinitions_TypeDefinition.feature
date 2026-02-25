Feature: Create Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: When the Select File button on the Import Type form is pressed, the file manager should open and the file should be uploaded.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinition   |
      | importButton     |
      | selectFileButton |
      | file             |

    Then TypeDefinition positive Successfully
      | fileUploaded |




