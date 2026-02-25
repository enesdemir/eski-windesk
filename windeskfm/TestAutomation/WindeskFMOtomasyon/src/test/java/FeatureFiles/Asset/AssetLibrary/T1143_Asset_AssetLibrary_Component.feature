Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  Scenario Outline: Should be able to perform a search by sending text into Global Search box

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage      |
      | globalSearchButton |

    And Component Enter WebElement Multy
      | searchInput | <searchInput> |

    And Component Click WebElement
      | searchButton |

    Then Component positive Successfully
      | successfulSearch |

    Examples:
      | searchInput |
      | Test        |


