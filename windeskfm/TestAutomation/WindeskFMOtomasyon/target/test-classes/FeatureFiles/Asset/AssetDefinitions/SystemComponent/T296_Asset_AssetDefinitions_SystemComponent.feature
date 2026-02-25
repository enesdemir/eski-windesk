Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: When text is entered into filtering field and "Contains" button is pressed, System Components that contains should be listed ("Class Name")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponent          |
      | selectSystemsDropdown    |
      | classNameFilteringButton |
      | filterDropdown           |
      | contains                 |

    And SystemComponent Enter WebElement
      | filterInput | <filterInput> |

    Then SystemComponent positive Successfully
      | filtered |

    Examples:
      | filterInput |
      | test        |

