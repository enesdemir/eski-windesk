Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  Scenario: When the Component List button on the detail form for the component is clicked, the inventory list of the component should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage       |
      | component           |
      | componentListButton |

    Then Component positive Successfully
      | componentList |

