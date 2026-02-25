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
  Scenario: When WO Form is opened, clicking on 'Delivered Materials' tab in the Detail section should display Delivered Materials list

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | workOrderOption           |
      | detailTab       |
      | DeliveredMatSection |

    Then MyWorkList positive Successfully
      | DeliveredMatClicked |
