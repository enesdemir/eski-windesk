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
  Scenario: In 'Add Type or Component to System' dropdown menu, when 'Add Type' selection is made from defined systems, current Type List should be displayed

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage        |
      | selectSystemsDropdown      |
      | selectSystemsOption        |
      | addTypeOrComponentDropdown |
      | addTypeOption              |

    Then SystemComponent positive Successfully
      | addTypeButton |
