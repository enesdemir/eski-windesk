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
  Scenario: When clicked to spare page asset-library-view should be viewed

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Spare Click WebElement
      | sparePage |

    Then Spare positive Successfully
      | spare |




