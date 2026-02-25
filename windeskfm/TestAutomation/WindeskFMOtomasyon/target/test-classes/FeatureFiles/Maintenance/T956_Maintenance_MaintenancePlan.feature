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
  Scenario: When Location input is being entered in Maintenance Plan Form should, Location list should appear

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton                |
      | locationScopeRadioButton |
      | addScopeButton           |

    Then MaintenancePlan positive Successfully
      | locationCheckbox |


