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
  Scenario: When click "Global Search" button, a search screen should open

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage   |
      | selectSystemsDropdown |
      | selectSystemsOption   |
      | globalSearchButton    |

    Then SystemComponent positive Successfully
      | searchInput |

