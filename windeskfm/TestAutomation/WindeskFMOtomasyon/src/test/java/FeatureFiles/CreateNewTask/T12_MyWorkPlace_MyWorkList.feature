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
  Scenario Outline: Fault_User shouldn't be able to Create New Task when didn't add Location

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |
      | faultOption        |

    And MyWorkList Enter WebElement Multy
      | summaryInput     | <summaryInput>     |
      | descriptionInput | <descriptionInput> |

    And MyWorkList Click WebElement
      | requestedByDropdown |
      | requestedByOption   |

    And MyWorkList Click WebElement
      | submitButton |

    Then MyWorkList positive Successfully
      | requiredMessage |

    Examples:
      | summaryInput               | descriptionInput                                                                |
      | Elektrikler kesildi        | Elektrikler kesildi, bilgisayarim calismiyor                                    |
      | Tavandan su damliyor       | Tavandan su damliyor, acilen bir personel gonderin                              |
