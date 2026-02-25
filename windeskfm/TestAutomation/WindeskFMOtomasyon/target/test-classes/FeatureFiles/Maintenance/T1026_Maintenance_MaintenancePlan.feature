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
  Scenario: Selection and addition from Selectable Check Lists should be possible.

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton          |
      | checkListTab       |
      | addCheckListButton |

    Then MaintenancePlan positive Successfully
      | selectCheckList |