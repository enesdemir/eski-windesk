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
  Scenario: When Add New Schedule Form is empty, "This area is required" warnings should appear

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton            |
      | schedulerTab         |
      | addScheduleButton    |
      | submitScheduleButton |

    Then MaintenancePlan positive Successfully
      | requiredMessage2 |