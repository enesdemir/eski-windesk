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
  Scenario Outline: AdditionalService_Additional Service task should be created when all required fields are filled

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton               |
      | selectTypeDropdown      |
      | additionalServiceOption |

    And MyWorkList Enter WebElement Multy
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
      | descriptionInput                                                                |
      | Elektrikler kesildi, bilgisayarim calismiyor                                    |
      | Tavandan su damliyor, acilen bir personel gonderin                              |
      | Oda cok sicak, kontrol edilmesini istiyorum, cok acil!!                         |
      | Klima calismiyor, acil bakilmasini istiyorum                                    |
      | Priz yerinden cikti, yenisi ile degistirilmesini istiyorum                      |
      | Boya yapilmasini istiyorum, duvar kirli gozukuyor yeniden boyanmasini istiyorum |