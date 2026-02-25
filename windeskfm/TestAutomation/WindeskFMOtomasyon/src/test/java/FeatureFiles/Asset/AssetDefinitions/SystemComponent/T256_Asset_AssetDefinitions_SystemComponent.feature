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
  Scenario: When selection is made from defined systems in 'Select Systems' dropdown menu, 'Add Type or Component to System' button should become visible

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage       |
      | selectSystemsDropdown |
      | selectSystemsOption    |

    Then SystemComponent positive Successfully
      | addTypeOrComponentDropdown |
