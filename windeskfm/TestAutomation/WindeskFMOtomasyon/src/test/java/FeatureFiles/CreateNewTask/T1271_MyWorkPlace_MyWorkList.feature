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
  Scenario: Fault_When Task Type is selected as Fault, Create Task - Fault form should be opened

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |
      | faultOption        |

    Then MyWorkList positive Successfully
      | summaryInput |
