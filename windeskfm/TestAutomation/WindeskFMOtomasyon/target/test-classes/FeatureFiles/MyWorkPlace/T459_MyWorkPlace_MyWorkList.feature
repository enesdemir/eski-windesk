Feature: WO Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully

  Scenario: When WO Form is opened, clicking on 'Documents' tab in the Detail section should display Documents list

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | workOrderOption        |
      | detailTab    |
      | DocumentsSection |

    Then MyWorkList positive Successfully
      | DocumentsPartClicked |
