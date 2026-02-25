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
  Scenario: AdditionalService_When Task Type is selected as Additional Service, Create Task - Additional Service form should be opened

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | addButton               |
      | selectTypeDropdown      |
      | additionalServiceOption |

    Then MyWorkList positive Successfully
      | descriptionInput |

