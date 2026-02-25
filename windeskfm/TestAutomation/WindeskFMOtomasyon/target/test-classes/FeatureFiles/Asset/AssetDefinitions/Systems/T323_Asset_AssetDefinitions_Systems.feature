Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User shouldn't be able to Add System when didn't add Category

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systemsPage       |
      | addButton         |
      | createdByDropdown |
      | createdByOption   |

    And Systems Enter WebElement Multy
      | nameInput | <nameInput> |

    And Systems Click WebElement
      | submitButton |

    Then Systems positive Successfully
      | requiredMessage |

    Examples:
      | nameInput               |
      | Cooling Systems         |


