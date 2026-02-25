Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario Outline: When "Ends With" within filtering dropdown next to "First Name" in User List is clicked, "First Name" that ends with entered text are listed

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage       |
      | firstNameFilterBtn |
      | filterDropdown     |
      | endsWithOpt        |

    And UserList Enter WebElement
      | filterSearchInput | <filterSearchInput> |

    And UserList Click WebElement
      | submitFilter |

    Then UserList positive Successfully
      | com |

    Examples:
      | filterSearchInput |
      | com               |
