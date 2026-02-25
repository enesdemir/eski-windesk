Feature: Create Asset Type Definition Form Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: Pressed the Choose Button under the Documents Tab, must be possible to Add a File by selecting it in the File Manager that opens.

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |
      | documentsTab       |
      | chooseButton       |

    Then TypeDefinition positive Successfully
      | fileManager |

