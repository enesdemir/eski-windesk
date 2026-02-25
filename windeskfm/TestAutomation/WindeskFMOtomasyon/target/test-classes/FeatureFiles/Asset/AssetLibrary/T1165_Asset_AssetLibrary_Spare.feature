Feature: Asset Library Spare Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When the Sample Maintenance Plan button on the detail form for Spare is clicked, the maintenance plans created for Spare should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Spare Click WebElement
      | sparePage                   |
      | spare                       |
      | sampleMaintenancePlanButton |

    Then Spare positive Successfully
      | sampleMaintenancePlanButton |


