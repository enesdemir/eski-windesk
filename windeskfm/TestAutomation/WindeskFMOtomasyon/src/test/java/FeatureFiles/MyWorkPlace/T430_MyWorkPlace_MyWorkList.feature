Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: User should be able to save changes made in Summary section

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder      |
      | summarySection |

    And MyWorkList Click WebElement
      | SubmitBtn |

    Then MyWorkList positive Successfully
      | SuccessMessage |
