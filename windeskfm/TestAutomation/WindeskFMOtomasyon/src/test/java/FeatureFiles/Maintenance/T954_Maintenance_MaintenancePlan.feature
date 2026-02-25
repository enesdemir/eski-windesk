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
  Scenario Outline: When Add Maintenance Plan Form is empty, "This area is required" warnings should appear

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton |

    And MaintenancePlan Click WebElement
      | startDate              |
      | twoThousandTwentyFour  |
      | twoThousandTwentyFive  |
      | januaryCalendar        |
      | endDateOption          |
      | endDate                |
      | twoThousandTwentyFour  |
      | twoThousandTwentyEight |
      | januaryCalendar        |
      | endDateOption          |
      | schedulerTab           |
      | addScheduleButton      |

    And MaintenancePlan Enter WebElement Multy
      | definitionInput | <definitionInput> |

    And MaintenancePlan Click WebElement
      | startDate                |
      | twoThousandTwentyFour    |
      | twoThousandTwentyFive    |
      | januaryCalendar          |
      | endDateOption            |
      | endDate                  |
      | twoThousandTwentyFour    |
      | twoThousandTwentyEight   |
      | januaryCalendar          |
      | endDateOption            |
      | recurrencePeriodDropdown |
      | dailyOption              |
      | workOrderStartTime       |

    And MaintenancePlan Enter WebElement Multy
      | workOrderStartTime | <workOrderStartTime> |


    And MaintenancePlan Click WebElement
      | workOrderStartTime         |
      | officialDayOptionsDropdown |
      | ignoreOption               |
      | weekendOptionsDropdown     |
      | ignoreOption               |
      | submitScheduleButton       |
      | checkListTab               |
      | addCheckListButton         |
      | selectCheckList            |
      | submitChecklistButton      |
      | relatedScheduleDropdown    |
      | relatedScheduleOption      |
      | generalTab                 |
      | submitMaintenancePlan      |


    Then MaintenancePlan positive Successfully
      | requiredMessage |

    Examples:
      | definitionInput | workOrderStartTime |
      | zamanlayıcı     | 002:11             |
