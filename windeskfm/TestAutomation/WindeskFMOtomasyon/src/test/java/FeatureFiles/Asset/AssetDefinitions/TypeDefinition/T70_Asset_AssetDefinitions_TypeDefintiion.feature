Feature: Create Asset Component

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User shouldn't be able to Add Type when didn't add Asset Type

    Given Home Click WebElement
      | asset            |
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
      | superSetOption                 |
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
 | modelNumberInput           | <modelNumberInput>           |
      | warrantyDurationPartsInput | <warrantyDurationPartsInput> |
      | warrantyDurationLaborInput | <warrantyDurationLaborInput> |
      | modelReferenceInput        | <modelReferenceInput>        |
    And TypeDefinition Click WebElement
      | submitButton |

    Then TypeDefinition positive Successfully
      | requiredMessage |

    Examples:
      | modelNumberInput | warrantyDurationPartsInput | warrantyDurationLaborInput | modelReferenceInput |
      | OMG 10-01-03   | 1                        | windesk.fm@tvf.gov.tr    | OMEGA             |
      | ARMSTRONG      | 2                        | windesk.fm@tvf.gov.tr    | UNIVAL            |
      | SU TETRAD      | 3                        | windesk.fm@tvf.gov.tr    | IKIZLER           |