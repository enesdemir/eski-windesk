Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario Outline: User should be able to edit text while adding Note

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder |
      | addNote   |
      | boldOpt   |

    And MyWorkList Enter WebElement
      | notepad | <notepad> |

    And MyWorkList Click WebElement
      | submitBtn |

    Then MyWorkList positive Successfully
      | boldedText |

    Examples:
      | notepad |
      | test    |
