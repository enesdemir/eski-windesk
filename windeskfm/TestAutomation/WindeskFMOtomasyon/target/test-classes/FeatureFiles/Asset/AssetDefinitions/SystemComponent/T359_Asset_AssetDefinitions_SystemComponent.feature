Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: Should be able to perform a search by sending text into Global Search box.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage       |
      | selectSystemsDropdown |
      | selectSystemsOption    |
      | globalSearchButton    |

    And SystemComponent Enter WebElement
      | globalSearchInput | <globalSearchInput> |

    And SystemComponent Click WebElement
      | searchButton |

    Then SystemComponent positive Successfully
      | searched |

    Examples:
      | globalSearchInput |
      | test              |

