Feature: Add Asset Components

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User should be able to add new Asset Component

    Given Home Click WebElement
      | asset           |
      | assetComponents |

    And AssetComponents Click WebElement
      | addButton         |
      | typesDropdown     |
      | typesOption       |
      | locationDropdown  |
      | oto1              |
      | oto1              |
      | oto1              |
      | oto1              |
      | oto1              |
      | oto1              |
      | oto1              |
      | spaceOption       |
      | createdByDropdown |
      | createdByOption   |

    And AssetComponents Enter WebElement Multy
      | descriptionInput | <descriptionInput> |

    And AssetComponents Click WebElement
      | submitButton |

    Then AssetComponents positive Successfully
      | successMessage |

    Examples:
      | descriptionInput   |
      | assetComponentTest |


