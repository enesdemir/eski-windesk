Feature: Asset Type Definition Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: By pressing the Select Button under the Documents Tab, it must be possible to Delete the Added File by selecting it in the File Manager that opens.

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | globalSearchButton |

    And TypeDefinition Enter WebElement
      | searchInp | <searchInp> |

    And TypeDefinition Click WebElement
      | searchButton |
      | textClearBtn |

    Then TypeDefinition positive Successfully
      | textCleared |

    Examples:
      | searchInp |
      | test      |


