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
  Scenario Outline: Fault_Fault task should be created when all required fields are filled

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
      | successMessage |


    Examples:
      | summaryInput               | descriptionInput                                                                |
      | Elektrikler kesildi        | Elektrikler kesildi, bilgisayarim calismiyor                                    |
      | Tavandan su damliyor       | Tavandan su damliyor, acilen bir personel gonderin                              |
      | Oda cok sicak              | Oda cok sicak, kontrol edilmesini istiyorum, cok acil!!                         |
      | Klima calismiyor           | Klima calismiyor, acil bakilmasini istiyorum                                    |
      | Priz yerinden cikti        | Priz yerinden cikti, yenisi ile degistirilmesini istiyorum                      |
      | Boya yapilmasini istiyorum | Boya yapilmasini istiyorum, duvar kirli gozukuyor yeniden boyanmasini istiyorum |