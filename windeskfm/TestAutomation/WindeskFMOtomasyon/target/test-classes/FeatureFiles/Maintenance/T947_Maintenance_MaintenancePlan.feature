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
  Scenario: Should open "Add Maintenance Plan Form" when clicked to Maintenance Planning Add Button

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton |

    Then MaintenancePlan positive Successfully
      | nameInput |

