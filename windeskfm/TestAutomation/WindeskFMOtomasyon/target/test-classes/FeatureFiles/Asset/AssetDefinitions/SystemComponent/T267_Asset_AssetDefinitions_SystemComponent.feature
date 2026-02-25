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
  Scenario: When edit button for a list item in System Components list is clicked, a selection menu should appear with options "Show Details" and "Delete."

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage   |
      | selectSystemsDropdown |
      | selectSystemsOption   |
      | threeDots             |

    Then SystemComponent positive Successfully
      | showDetailsButton |
      | deleteButton      |

