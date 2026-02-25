Feature: Maintenance Plan Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234             |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When Component input is being entered in Maintenance Plan Form, Component list should appear

    Given Home Click WebElement
      | maintenance     |
      | maintenancePlan |

    And MaintenancePlan Click WebElement
      | addButton      |
      | addScopeButton |

    And MaintenancePlan Click WebElement
      | selectTypeDropdown    |

    And MaintenancePlan Click WebElement
      | selectTypeOption      |
      | searchComponentButton |


    Then MaintenancePlan positive Successfully
      | componentScopeOption |


