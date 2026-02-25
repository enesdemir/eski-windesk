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
  Scenario: Issue_When Cancel button is clicked in Create Task Form, form should close, and a new task should not be created

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton               |
      | selectTypeDropdown      |
      | additionalServiceOption |
      | closeButton             |

    Then MyWorkList positive Successfully
      | addButton |
