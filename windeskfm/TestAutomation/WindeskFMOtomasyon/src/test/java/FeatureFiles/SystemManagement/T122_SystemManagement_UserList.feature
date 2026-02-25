Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  @SmokeTest @Regression
  Scenario Outline: User should be able to clear search box after clicking textClear button

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage       |
      | globalSearchButton |

    And UserList Enter WebElement Multy
      | searchInput | <searchInput> |

    And UserList Click WebElement
      | textClear |

    Then UserList positive Successfully
      | searchInput |

    Examples:
      | searchInput |
      | test        |