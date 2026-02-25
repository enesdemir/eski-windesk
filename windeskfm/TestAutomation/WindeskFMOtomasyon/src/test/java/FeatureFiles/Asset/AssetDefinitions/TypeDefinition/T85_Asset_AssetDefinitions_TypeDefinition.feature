Feature: Create Asset Type Definition

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User shouldn't be able to Add Type when didn't add Model Reference

    Given Home Click WebElement
      | asset           |
      | assetDefinitions |

    And TypeDefinition Click WebElement
      | typeDefinitionPage |
      | addButton          |

    And TypeDefinition Click WebElement
      | categoryDropdown               |
      | categoryOption                 |
      | typeCategoryDropdown           |
      | typeCategoryOption             |
      | superSetDropdown               |
      | superSetOption       |
      | assetTypeDropdown              |
      | assetTypeOption                |
      | createdByDropdown              |
      | createdByOption                |
      | manufacturerDropdown           |
      | manufacturerOption             |
      | brandDropdown                  |
      | brandOption                    |
      | warrantyGuarantorPartsDropdown |
      | warrantyGuarantorPartsOption   |
      | warrantyGuarantorLaborDropdown |
      | warrantyGuarantorLaborOption   |
      | warrantyDurationUnitDropdown   |
      | warrantyDurationUnitOption     |
      | measurementUnitDropdown        |
      | measurementUnitOption          |
      | durationUnitDropdown           |
      | durationUnitOption             |

    And TypeDefinition Enter WebElement Multy
      | modelNumberInp           | <modelNumberInp>           |
      | warrantyDurationPartsInp | <warrantyDurationPartsInp> |
      | warrantyDurationLaborInp | <warrantyDurationLaborInp> |

    And TypeDefinition Click WebElement
      | submitButton |

    Then TypeDefinition positive Successfully
      | requiredMessage |

    Examples:
      | modelNumberInp | warrantyDurationPartsInp | warrantyDurationLaborInp |
      | OMG 10-01-03   | 1                        | windesk.fm@tvf.gov.tr    |
      | ARMSTRONG      | 2                        | windesk.fm@tvf.gov.tr    |
      | SU TETRAD      | 3                        | windesk.fm@tvf.gov.tr    |