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
  Scenario: Fault_When all fields are empty in Create Task Form, clicking 'Add' button should trigger a 'This field is required' alert, and form should not be created

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |
      | faultOption        |
      | submitButton       |

    Then MyWorkList positive Successfully
      | requiredMessage |
