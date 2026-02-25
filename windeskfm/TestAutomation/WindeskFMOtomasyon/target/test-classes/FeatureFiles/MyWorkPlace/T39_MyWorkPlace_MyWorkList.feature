Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: User should be able to add Effort to selected task

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | workOrderOption |
      | effortButton    |
      | startDateInput  |
      | todayButton     |
      | endDateInput    |
      | todayButton     |
      | typeDropdown    |
      | wayTypeOption   |


    And MyWorkList Click WebElement
      | effortSubmitButton |
      | detailTab          |
      | effortsSection     |

    Then MyWorkList positive Successfully


