Feature: Create Asset Type Definition Form Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: By pressing the Select Button under the Documents Tab, it must be possible to Delete the Added File by selecting it in the File Manager that opens.

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |
      | imagesTab          |
      | deleteButton       |

    Then TypeDefinition positive Successfully
      | dragDropWriting |

