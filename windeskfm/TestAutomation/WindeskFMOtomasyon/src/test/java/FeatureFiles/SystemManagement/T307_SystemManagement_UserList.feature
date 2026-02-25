Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario Outline: When "Ends With" within filtering dropdown next to "Email" in User List is clicked, "Email" that ends with entered text are listed

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage   |
      | emailFilterBtn |
      | filterDropdown |
      | endsWithOpt    |

    And UserList Enter WebElement
      | filterSearchInput | <filterSearchInput> |

    And UserList Click WebElement
      | submitFilter |

    Then UserList positive Successfully
      | com |

    Examples:
      | filterSearchInput |
      | com               |
