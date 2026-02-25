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
  Scenario Outline: "Work Order Start Time" should be required and not empty in New Schedule Add Form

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

    And MaintenancePlan Click WebElement
      | officialDayOptionsDropdown |
      | ignoreOption               |
      | weekendOptionsDropdown     |
      | ignoreOption               |
      | submitScheduleButton       |

    Then MaintenancePlan positive Successfully
      | requiredMessage2 |

    Examples:
      | nameInput      | definitionInput |
      | Asansör Bakımı | zamanlayıcı     |
