Feature: Asset Library Spare Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: When the Documents button on the Spare detail form is clicked, the Spare document list should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Spare Click WebElement
      | sparePage       |
      | spare           |
      | documentsButton |

    Then Spare positive Successfully
      | documentsButton |


