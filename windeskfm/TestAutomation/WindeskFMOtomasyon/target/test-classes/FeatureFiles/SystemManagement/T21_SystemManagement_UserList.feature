Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  @SmokeTest @Regression
  Scenario: User shouldn't be creating new user when didn't enter user any required area

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | addButton   |

    And UserList Click WebElement
      | submitButton |

    Then UserList positive Successfully
      | requiredMessage |
