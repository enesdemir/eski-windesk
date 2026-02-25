Feature: System Component Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario Outline: In 'Select Systems' dropdown menu,be able to perform a search using a search box.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And SystemComponent Click WebElement
      | systemComponentPage   |
      | selectSystemsDropdown |

    And SystemComponent Enter WebElement
      | searchSystemsInput | <searchSystemsInput> |

    Then SystemComponent positive Successfully
      | selectSystemsOption |

    Examples:
      | searchSystemsInput |
      | deneme      |




