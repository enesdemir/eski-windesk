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
  Scenario Outline: Previously created Schedulers (at least one) should be listed in Scheduler part of Add New Maintenance Planning Form

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton |

    And MaintenancePlan Enter WebElement Multy
      | nameInput | <nameInput> |


    And MaintenancePlan Click WebElement
      | workflowDropdown        |
      | workflowOption          |
      | maintenanceTypeDropdown |
      | maintenanceTypeOption   |
      | categoryDropdown        |
      | categoryOption          |
      | startDate               |
      | twoThousandTwentyFour   |
      | twoThousandTwentyFive   |
      | januaryCalendar         |
      | endDateOption           |
      | endDate                 |
      | twoThousandTwentyFour   |
      | twoThousandTwentyEight  |
      | januaryCalendar         |
      | endDateOption           |
      | priorityDropdown        |
      | priorityOption          |
      | schedulerTab            |
      | addScheduleButton       |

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


    Then MaintenancePlan positive Successfully
      | createdScheduler |

    Examples:
      | nameInput      | definitionInput | workOrderStartTime |
      | Asansör Bakımı | zamanlayıcı     | 002:11             |
