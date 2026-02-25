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
  Scenario: When WO Form is opened, clicking on 'Material Requests' tab in the Detail section should display Material Requests list

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | workOrderOption          |
      | detailTab      |
      | resourceRequestsSection |

    Then MyWorkList positive Successfully
      | resourceRequestsOpened |
