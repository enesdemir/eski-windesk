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
  Scenario: When "Delete" button is clicked on edit button for list item in System Components list, row related to System Component should be deleted.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage   |
      | selectSystemsDropdown |
      | selectSystemsOption   |
      | threeDots             |
      | deleteButton          |
      | yes                   |

    Then SystemComponent positive Successfully
      | successMessage |

