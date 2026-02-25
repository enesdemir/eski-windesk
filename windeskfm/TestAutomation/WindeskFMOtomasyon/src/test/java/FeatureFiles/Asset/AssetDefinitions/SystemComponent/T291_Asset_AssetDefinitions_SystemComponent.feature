Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: When text is entered into filtering field and "Ends With" button is pressed, System Components that end with entered text should be listed ("Description")

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponent            |
      | selectSystemsDropdown      |
      | selectSystemOption         |
      | descriptionFilteringButton |
      | filterDropdown             |
      | endsWith                   |

    And SystemComponent Enter WebElement
      | filterInput | <filterInput> |

    Then SystemComponent positive Successfully
      | filtered |

    Examples:
      | filterInput |
      | test        |

