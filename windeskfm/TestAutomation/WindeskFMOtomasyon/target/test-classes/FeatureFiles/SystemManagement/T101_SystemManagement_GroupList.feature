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
  Scenario Outline: User should see New Added Group in Group List

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And GroupList Click WebElement
      | groupListPage |
      | addButton     |

    And GroupList Enter WebElement Multy
      | nameInput | <nameInput> |

    And GroupList Click WebElement
      | submitButton |

    Then GroupList positive Successfully
      | successMessage |

    Examples:
      | nameInput  |
      | testGroup1 |
