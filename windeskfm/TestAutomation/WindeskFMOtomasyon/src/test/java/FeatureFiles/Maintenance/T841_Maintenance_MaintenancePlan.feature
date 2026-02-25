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
  Scenario: When clicked to Summary button inside three dots, Summary of maintenance plan is viewed

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | threeDots     |
      | summaryButton |

    Then MaintenancePlan positive Successfully
      | summaryOpened |
