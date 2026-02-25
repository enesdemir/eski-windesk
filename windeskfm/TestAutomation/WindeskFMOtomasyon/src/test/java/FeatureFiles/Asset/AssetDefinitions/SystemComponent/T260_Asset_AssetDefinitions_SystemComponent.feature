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
  Scenario: Should allow selection of a type from current Type List under "Add Type" section and assign to System

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage        |
      | selectSystemsDropdown      |
      | selectSystemsOption        |
      | addTypeOrComponentDropdown |
      | addTypeOption              |
      | typeSelection              |
      | submitButton               |

    Then SystemComponent positive Successfully
      | successMessage |

