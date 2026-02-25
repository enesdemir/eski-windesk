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
  Scenario: Spare's description must be displayed in the Spare's detail form, if added.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Spare Click WebElement
      | sparePage |
      | spare     |

    Then Spare positive Successfully
      | description |


