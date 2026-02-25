Feature: Create New Task

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully



  Scenario: When Upload button is clicked in Create Task Form, file manager should be opened

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | createTaskBtn |
      | uploadBtn     |

    Then MyWorkList positive Successfully
      | fileManager |
