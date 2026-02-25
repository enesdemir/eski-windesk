Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When "Show Details" button is clicked on edit button for list item in System Components list, a form related to System Component should appear.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage       |
      | selectSystemsDropdown |
      | selectSystemsOption    |
      | threeDots             |
      | showDetailsButton     |

    Then SystemComponent positive Successfully
      | showDetailsOpened |

