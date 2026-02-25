Feature: Create New Task

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: Issue_User shouldn't be able to Create New Task when didn't add Description

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |
      | issueOption        |

    And MyWorkList Enter WebElement Multy
      | summaryInput | <summaryInput> |

    And MyWorkList Click WebElement
      | requestedByDropdown |
      | requestedByOption   |
      | locationDropdown    |
      | oto1                |
      | oto1                |
      | oto1                |
      | oto1                |
      | oto1                |
      | locationOption      |


    And MyWorkList Click WebElement
      | submitButton |

    Then MyWorkList positive Successfully
      | requiredMessage |

    Examples:
      | summaryInput               |
      | Elektrikler kesildi        |
      | Tavandan su damliyor       |
      | Oda cok sicak              |
      | Klima calismiyor           |
      | Priz yerinden cikti        |
      | Boya yapilmasini istiyorum |