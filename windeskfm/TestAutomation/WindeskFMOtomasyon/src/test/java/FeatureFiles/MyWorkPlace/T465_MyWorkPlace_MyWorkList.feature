Feature: Create New Task

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  @SmokeTest @Regression
  Scenario Outline: In WO Form, when 'Effort' button that creates action on form is clicked, 'Add Effort' form displayed, and selection made to enter effort. Effort entry visible in 'Effort' tab on WO Detail screen

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder        |
      | effortBtn        |
      | startDate        |
      | endDate          |
      | typeDropdown     |
      | typeDropdownWork |

    And MyWorkList Enter WebElement
      | effortInput | <effortInput> |

    And MyWorkList Click WebElement
      | submitBtn |

    Then MyWorkList positive Successfully
      | successMessage |
    Examples:
      | effortInput |
      | 0030        |
