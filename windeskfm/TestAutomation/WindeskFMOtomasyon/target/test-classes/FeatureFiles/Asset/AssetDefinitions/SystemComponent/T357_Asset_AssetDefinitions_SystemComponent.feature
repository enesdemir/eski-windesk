Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When select "Serial Number" column in "Select Column", it is added to System Components list

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage  |
      | moreColumnsButton    |
      | selectColumnDropdown |
      | serialNumberCheckbox |

    Then SystemComponent positive Successfully
      | serialNumberColumn |


