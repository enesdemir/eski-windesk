Feature: Create Asset Component

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User shouldn't be able to Add Type when didn't add Category

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |

    And TypeDefinition Click WebElement
      | typeCategoryDropdown |
      | typeCategoryOption   |
      | superSetDropdown     |
      | superSetOption       |

    And TypeDefinition Click WebElement
      | assetTypeDropdown    |
      | assetTypeOption      |
      | createdByDropdown    |
      | createdByOption      |
      | manufacturerDropdown |
      | manufacturerOption   |

    And TypeDefinition Click WebElement
      | brandDropdown        |
      | brandOption          |

    And TypeDefinition Enter WebElement Multy
      | modelNumberInput | <modelNumberInput> |

    And TypeDefinition Click WebElement
      | warrantyGuarantorPartsDropdown |
      | warrantyGuarantorPartsOption   |

    And TypeDefinition Enter WebElement Multy
      | warrantyDurationPartsInput | <warrantyDurationPartsInput> |

    And TypeDefinition Click WebElement
      | warrantyGuarantorLaborDropdown |
      | warrantyGuarantorLaborOption   |

    And TypeDefinition Enter WebElement Multy
      | warrantyDurationLaborInput | <warrantyDurationLaborInput> |

    And TypeDefinition Click WebElement
      | warrantyDurationUnitDropdown |
      | warrantyDurationUnitOption   |
      | measurementUnitDropdown      |
      | measurementUnitOption        |
      | durationUnitDropdown         |
      | durationUnitOption           |

    And TypeDefinition Enter WebElement Multy
      | modelReferenceInput | <modelReferenceInput> |

    And TypeDefinition Click WebElement
      | submitButton |

    Then TypeDefinition positive Successfully
      | requiredMessage |

    Examples:
      | modelNumberInput | warrantyDurationPartsInput | warrantyDurationLaborInput | modelReferenceInput |
      | OMG 10-01-03     | 1                          | windesk.fm@tvf.gov.tr      | OMEGA               |
      | ARMSTRONG        | 2                          | windesk.fm@tvf.gov.tr      | UNIVAL              |
      | SU TETRAD        | 3                          | windesk.fm@tvf.gov.tr      | IKIZLER             |