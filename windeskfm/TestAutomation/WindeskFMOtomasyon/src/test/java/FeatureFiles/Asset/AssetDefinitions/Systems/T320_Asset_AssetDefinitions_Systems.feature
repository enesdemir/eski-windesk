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
  Scenario Outline: User should be able to Add Systems in the System library

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systemsPage       |
      | addButton         |
      | categoryDropdown  |
      | categoryOption    |
      | createdByDropdown |
      | createdByOption   |

    And Systems Enter WebElement Multy
      | nameInput | <nameInput> |

    And Systems Click WebElement
      | submitButton       |

    Then Systems positive Successfully
      | successMessage |

    Examples:
      | nameInput               |
      | Cooling Systems         |
      | Yangin Algilama Sistemi |
      | Iklimlendirme Sistemi   |

