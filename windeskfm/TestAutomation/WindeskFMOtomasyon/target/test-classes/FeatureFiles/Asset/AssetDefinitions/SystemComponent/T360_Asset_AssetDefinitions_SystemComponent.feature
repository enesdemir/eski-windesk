Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | user1         |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: Text sent into Global Search box should be clearable with "Clear" button.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage |
      | globalSearchButton  |

    And SystemComponent Enter WebElement
      | globalSearchInput | <globalSearchInput> |

    And SystemComponent Click WebElement
      | textClearButton |

    Then SystemComponent positive Successfully
      | globalSearchInput |

    Examples:
      | globalSearchInput |
      | test              |

