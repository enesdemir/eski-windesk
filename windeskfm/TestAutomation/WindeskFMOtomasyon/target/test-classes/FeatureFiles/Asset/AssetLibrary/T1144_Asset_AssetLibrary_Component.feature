Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  Scenario Outline: Text sent into Global Search box should be clearable with "Clear" button

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage      |
      | globalSearchButton |

    And Component Enter WebElement Multy
      | searchInput | <searchInput> |

    And Component Click WebElement
      | textClear |

    Then Component positive Successfully
      | searchInput |

    Examples:
      | searchInput |
      | test        |


