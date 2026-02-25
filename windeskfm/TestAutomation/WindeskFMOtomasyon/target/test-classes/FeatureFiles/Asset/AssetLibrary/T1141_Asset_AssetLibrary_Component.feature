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
  Scenario: When clicked to component page asset-library-view should be viewed

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage |

    Then Component positive Successfully
      | globalSearchButton |




