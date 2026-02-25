Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When sorting button next to column names in System Components list is clicked, it should be able to perform alphabetical sorting based on "Class Name" column.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponent        |
      | selectSystemsDropdown  |
      | selectSystemOption     |
      | classNameSortingButton |

    Then SystemComponent positive Successfully
      | sortedList |

