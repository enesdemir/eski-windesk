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
  Scenario: When "Add Component" option is selected from Select Systems dropdown menu, current Component List should be displayed

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage        |
      | selectSystemsDropdown      |
      | selectSystemsOption        |
      | addTypeOrComponentDropdown |
      | addComponentOption         |

    Then SystemComponent positive Successfully
      | addComponentButton |

