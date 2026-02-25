Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario: Components should be displayed as a grid when you click on the Grid view on the Asset-Library-View page.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage  |
      | gridViewButton |

    Then Component positive Successfully
      | viewSelected |
