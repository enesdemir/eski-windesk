Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: When text is entered into filtering field next to column name, and "Starts With" button is pressed, System Components that starts with entered text listed ("Description")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponent            |
      | selectSystemsDropdown      |
      | selectSystemOption         |
      | descriptionFilteringButton |
      | filterDropdown             |
      | startsWith                 |

    And SystemComponent Enter WebElement
      | filterInput | <filterInput> |

    Then SystemComponent positive Successfully
      | filtered |

    Examples:
      | filterInput |
      | test        |

