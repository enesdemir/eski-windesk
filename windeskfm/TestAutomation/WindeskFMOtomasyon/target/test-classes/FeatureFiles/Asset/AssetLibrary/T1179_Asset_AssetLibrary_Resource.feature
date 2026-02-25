Feature: Asset Library Resource Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When the Resource List button on the Resource detail form is clicked, the Resource in inventory list should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage       |
      | resource           |
      | resourceListButton |

    Then Resource positive Successfully
      | id |




