Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When filtering button next to column names in System Components list is clicked, it display options for "Starts With, Ends With, Contains" with respect to "Description" column

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponent            |
      | selectSystemsDropdown      |
      | selectSystemOption         |
      | descriptionFilteringButton |
      | filterDropdown             |

    Then SystemComponent positive Successfully
      | startsWith |
      | endsWith   |
      | contains   |

