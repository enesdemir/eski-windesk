Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When "10" button is clicked in page dropdown, 10 items should be displayed

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage   |
      | selectSystemsDropdown |
      | selectSystemsOption   |
      | pageDropdown          |
      | tenPerPage            |

    Then SystemComponent positive Successfully
      | tenDisplayed |


