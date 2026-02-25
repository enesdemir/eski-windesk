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
  Scenario: When click "Global Search" button, a search screen should open

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage       |
      | globalSearchButton |

    Then Resource positive Successfully
      | searchInput |




