Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  Scenario Outline: When "Starts With" within filtering dropdown next to "Last name" in User List is clicked, "Last name" that begins with entered text are listed

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage      |
      | lastNameFilterBtn |
      | filterDropdown    |
      | startsWithOpt     |

    And UserList Enter WebElement
      | filterSearchInput | <filterSearchInput> |

    And UserList Click WebElement
      | submitFilter |

    Then UserList positive Successfully
      | us |

    Examples:
      | filterSearchInput |
      | us                |
