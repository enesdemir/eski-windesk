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
  Scenario Outline: Text sent into Global Search box should be clearable with "Clear" button

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage       |
      | globalSearchButton |

    And Resource Enter WebElement Multy
      | searchInput | <searchInput> |

    And Resource Click WebElement
      | textClear |

    Then Resource positive Successfully
      | searchInput |

    Examples:
      | searchInput |
      | test        |




