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
  Scenario Outline: Fault_User shouldn't be able to Create New Task when didn't add Requested by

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
      | locationDropdown |
      | oto1             |
      | oto1             |
      | oto1             |
      | oto1             |
      | oto1             |
      | locationOption   |


    And MyWorkList Click WebElement
      | submitButton |

    Then MyWorkList positive Successfully
      | requiredMessage |


    Examples:
      | descriptionInput                                        |
      | Elektrikler kesildi, bilgisayarim calismiyor            |
      | Tavandan su damliyor, acilen bir personel gonderin      |
      | Oda cok sicak, kontrol edilmesini istiyorum, cok acil!! |