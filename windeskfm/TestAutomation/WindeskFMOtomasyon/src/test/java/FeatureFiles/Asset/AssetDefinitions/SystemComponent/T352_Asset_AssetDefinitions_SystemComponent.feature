Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When "50" button is clicked in page dropdown, 50 items should be displayed

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage    |
      | selectSystemsDropdown |
      | selectSystemsOption   |
      | pageDropdown          |
      | fiftyPerPage          |

    Then SystemComponent positive Successfully
      | fiftyDisplayed |


