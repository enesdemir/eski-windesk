Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  @SmokeTest @Regression
  Scenario: User should be able to Assign to Other User

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | myWorksTab              |
      | workOrderOption         |
      | assignToOtherUserButton |
      | selectUserDropdown      |
      | selectUserOption        |
      | selectUserSubmitButton  |


    Then MyWorkList positive Successfully
      | successMessage |
