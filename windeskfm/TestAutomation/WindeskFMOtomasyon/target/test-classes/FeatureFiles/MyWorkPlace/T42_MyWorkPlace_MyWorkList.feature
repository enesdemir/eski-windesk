Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: User should be able to change Component Status

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder              |
      | componentStatusSection |
      | selectCategoryDropdown |
      | activeOpt              |
      | submitBtn              |

    Then MyWorkList positive Successfully
      | SuccessMessage |
