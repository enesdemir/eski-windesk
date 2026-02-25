Feature: Maintenance Plan Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234             |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When clicked to cancel button inside three dots, approve cancellation form is viewed

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | threeDots    |
      | cancelButton |

    Then MaintenancePlan positive Successfully
      | yes |
