Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: User should be able to add Material Request

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | workOrderOption       |
      | resourceRequestButton |

    And MyWorkList Enter WebElement Multy
      | subjectInput | <subjectInput> |
      | detailInput  | <detailInput>  |

    And MyWorkList Click WebElement
      | MaterialsListDropdown |
      | MaterialsListOpt      |

    And MyWorkList Enter WebElement
      | Amount | <Amount> |

    And MyWorkList Click WebElement
      | SubmitBtn |

    Then MyWorkList positive Successfully
      | SuccessMessage |
    Examples:
      | Amount |
      | 1      |
