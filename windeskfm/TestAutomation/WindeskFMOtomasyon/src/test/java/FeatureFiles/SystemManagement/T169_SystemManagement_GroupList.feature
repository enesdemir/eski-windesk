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
  Scenario: User should be able to view Selection Menu when click Edit-Delete Button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And GroupList Click WebElement
      | groupListPage |
      | threeDots     |

    Then GroupList positive Successfully
      | editButton |

