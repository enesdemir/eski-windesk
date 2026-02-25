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
  Scenario Outline: Issue_Issue Task should be created when all required fields are filled

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton          |
      | selectTypeDropdown |
      | issueOption        |

    And MyWorkList Enter WebElement Multy
      | summaryInput     | <summaryInput>     |
      | descriptionInput | <descriptionInput> |

    And MyWorkList Click WebElement
      | requestedByDropdown |
      | requestedByOption   |
      | locationDropdown    |

    And MyWorkList Enter WebElement Multy
      | locationSearchInput | <locationSearchInput> |

    And MyWorkList Press Enter WebElement
      | locationSearchInput |

    And MyWorkList Click WebElement
      | locationOption |

    And MyWorkList Click WebElement
      | submitButton |

    Then MyWorkList positive Successfully
      | successMessage |

    Examples:
      | summaryInput               | descriptionInput                                                                | locationSearchInput |
      | Klima calismiyor           | Klima calismiyor, acil bakilmasini istiyorum                                    | Bekleme             |
      | Priz yerinden cikti        | Priz yerinden cikti, yenisi ile degistirilmesini istiyorum                      | Bekleme             |
      | Boya yapilmasini istiyorum | Boya yapilmasini istiyorum, duvar kirli gozukuyor yeniden boyanmasini istiyorum | Bekleme             |