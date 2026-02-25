Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |


  Scenario Outline: Search box should search when text is written inside

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage       |
      | globalSearchButton |

    And UserList Enter WebElement
      | searchInput | <searchInput> |

    And UserList Click WebElement
      | searchButton |

    Then UserList positive Successfully
      | SearchRes |

    Examples:
      | searchInput |
      | test        |