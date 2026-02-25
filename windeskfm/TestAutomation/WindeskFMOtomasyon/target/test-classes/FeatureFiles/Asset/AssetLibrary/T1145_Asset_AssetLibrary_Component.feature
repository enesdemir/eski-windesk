Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: Global Search should be closable with "Global Search Exit" button

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage      |
      | globalSearchButton |
      | closeButton        |

    Then Component positive Successfully
      | globalSearchButton |

