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
  Scenario: Component should be added to the system when selected from component list

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage        |
      | selectSystemsDropdown      |
      | selectSystemsOption        |
      | addTypeOrComponentDropdown |
      | addComponentOption         |
      | componentSelection         |
      | submitButton               |

    Then SystemComponent positive Successfully
      | successMessage |
