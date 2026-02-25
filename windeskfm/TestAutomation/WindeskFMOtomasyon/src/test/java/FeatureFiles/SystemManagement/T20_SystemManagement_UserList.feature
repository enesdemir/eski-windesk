Feature: Create New User

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  @SmokeTest @Regression
  Scenario Outline: Create new user with Data Table

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | addButton    |

    And UserList Enter WebElement Multy
      | usernameInput   | <usernameInput>   |
      | nameInput       | <nameInput>       |
      | surnameInput    | <surnameInput>    |
      | emailInput      | <emailInput>      |
      | companyInput    | <companyInput>    |
      | departmentInput | <departmentInput> |
      | jobTitleInput   | <jobTitleInput>   |
      | tagInput        | <tagInput>        |


    And UserList Click WebElement
      | timeZoneDropdown    |
      | timeZoneOption      |
      | languageDropdown    |
      | languageOption      |
      | landingPageDropdown |
      | landingPageOption   |
      | accessTypeDropdown  |
      | accessTypeOption    |
      | dateFormatDropdown  |
      | dateFormatOption    |
      | passwordSection     |


    And UserList Enter WebElement Multy
      | passwordInput        | <passwordInput>        |
      | confirmPasswordInput | <confirmPasswordInput> |

    And UserList Click WebElement
      | generalSection |
      | submitButton   |

    Then UserList positive Successfully
      | successMessage |


    Examples:
      | usernameInput | nameInput | surnameInput | emailInput        | companyInput | departmentInput | jobTitleInput | tagInput | passwordInput | confirmPasswordInput |
      | cemre_uzuun   | cemresusu | uzunnn       | cemresu@gmail.com | signum       | testing         | tester        | taggggg  | 12345678      | 12345678             |
