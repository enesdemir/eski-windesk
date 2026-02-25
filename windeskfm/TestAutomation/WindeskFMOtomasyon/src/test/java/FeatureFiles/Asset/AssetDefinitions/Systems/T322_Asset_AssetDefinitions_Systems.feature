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
  Scenario: User shouldn't be able to Add System when didn't add Name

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
      | submitButton      |

    Then Systems positive Successfully
      | requiredMessage |

