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
  Scenario: When Resource detail form is opened, the Resource's category name should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage |
      | resource     |

    Then Resource positive Successfully
      | category |




