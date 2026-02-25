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
  Scenario Outline: "End Date" should be required and not empty in Add Maintenance Plan Form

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
      | checkListTab               |
      | addCheckListButton         |
      | selectCheckList            |
      | submitChecklistButton      |
      | relatedScheduleDropdown    |
      | relatedScheduleOption      |
      | generalTab                 |

    And MaintenancePlan Enter WebElement Multy
      | endDateInput | <endDateInput> |

    And MaintenancePlan Click WebElement
      | endDate               |
      | submitMaintenancePlan |


    Then MaintenancePlan positive Successfully
      | successMessage |

    Examples:
      | nameInput      | definitionInput | workOrderStartTime | endDateInput |
      | Asansör Bakımı | zamanlayıcı     | 002:11             | .            |
