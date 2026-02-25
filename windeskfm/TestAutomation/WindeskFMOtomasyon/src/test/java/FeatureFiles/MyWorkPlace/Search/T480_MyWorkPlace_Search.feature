Feature: My Work Place Search Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  @SmokeTest @Regression
  Scenario: Global Search should be closable using an 'Exit' button

    Given Home Click WebElement
      | myWorkPlace |
      | search      |

    And Search Click WebElement
      | globalSearchButton |
      | exitButton         |

    Then Search positive Successfully
      | globalSearchClosed |
