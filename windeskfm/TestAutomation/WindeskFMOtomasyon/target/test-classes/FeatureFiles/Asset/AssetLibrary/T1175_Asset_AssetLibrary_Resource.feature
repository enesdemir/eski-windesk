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
  Scenario: Global Search should be closable with "Global Search Exit" button

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage       |
      | globalSearchButton |
      | closeButton         |

    Then Resource positive Successfully
      | globalSearchButton |




