Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When Documents Tab is pressed, Documents Screen should be displayed.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systemsPage         |
      | addButton |
      | documentsTab   |

    Then Systems positive Successfully
      | chooseDocuments |


