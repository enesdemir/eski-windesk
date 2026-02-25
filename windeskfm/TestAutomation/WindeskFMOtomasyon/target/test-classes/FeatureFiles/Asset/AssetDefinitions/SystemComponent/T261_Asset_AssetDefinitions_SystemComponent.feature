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
  Scenario: Within Select Systems dropdown menu, systems that are defined should be closable under "Add Type" section using Cancel button in current Type List

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage        |
      | selectSystemsDropdown      |
      | selectSystemsOption        |
      | addTypeOrComponentDropdown |
      | addTypeOption              |
      | cancelButton               |

    Then SystemComponent positive Successfully
      | selectSystemsDropdown |

