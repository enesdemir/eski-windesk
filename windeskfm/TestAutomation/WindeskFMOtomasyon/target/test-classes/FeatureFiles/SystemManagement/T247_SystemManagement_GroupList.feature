Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: User should be able to delete group name on global search with TextClear button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And GroupList Click WebElement
      | groupListPage      |
      | globalSearchButton |

    And GroupList Enter WebElement Multy
      | searchInput | <searchInput> |

    And GroupList Click WebElement
      | searchButton |
      | textClear    |

    Then GroupList positive Successfully
      | searchInput |

    Examples:
      | searchInput |
      | group1      |

