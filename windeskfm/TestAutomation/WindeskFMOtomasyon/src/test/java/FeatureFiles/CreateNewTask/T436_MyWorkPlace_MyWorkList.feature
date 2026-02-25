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
  Scenario: When select task type dropdown is clicked the options "Fault", "Issue", "Additional Service" should be displayed

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |

    Then MyWorkList positive Successfully
      | faultOption             |
      | issueOption             |
      | additionalServiceOption |


