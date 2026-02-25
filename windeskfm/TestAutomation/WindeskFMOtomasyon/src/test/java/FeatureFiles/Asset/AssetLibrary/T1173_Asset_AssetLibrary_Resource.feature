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
  Scenario Outline: Should be able to perform a search by sending text into Global Search box

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage       |
      | globalSearchButton |

    And Resource Enter WebElement Multy
      | searchInput | <searchInput> |

    And Resource Click WebElement
      | searchButton |

    Then Resource positive Successfully
      | successfulSearch |

    Examples:
      | searchInput |
      | test        |




