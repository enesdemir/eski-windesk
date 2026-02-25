Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  Scenario: When user click on the Documents button on the component's detail form, the component's document list should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage   |
      | component       |
      | documentsButton |

    Then Component positive Successfully
      | documents |

