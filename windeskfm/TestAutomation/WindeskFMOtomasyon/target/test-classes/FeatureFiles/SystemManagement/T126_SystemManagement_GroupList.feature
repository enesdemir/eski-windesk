Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  @SmokeTest @Regression
  Scenario: User shouldn't be able to Add New Group and should receive a Warning when didn't add Group Name

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And GroupList Click WebElement
      | groupListPage |
      | addButton     |
      | submitButton  |

    Then GroupList positive Successfully
      | requiredMessage |
