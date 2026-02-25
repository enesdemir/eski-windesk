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
  Scenario: User should be able to view the Edit Item Form when Click to Edit Button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And GroupList Click WebElement
      | groupListPage |
      | threeDots     |
      | editButton    |

    Then GroupList positive Successfully
      | nameInput |

