Feature: Asset Library Resource Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: Resources should be displayed as a list when you click on the List view on the Asset-Library-View page.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Resource Click WebElement
      | resourcePage   |
      | listViewButton |

    Then Resource positive Successfully
      | listView |




