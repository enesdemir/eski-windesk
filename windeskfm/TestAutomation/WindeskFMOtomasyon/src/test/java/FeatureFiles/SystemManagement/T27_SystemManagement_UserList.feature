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
  Scenario Outline: User shouldn't be creating new user when didn't enter department in required area with Data Table

    Given Home Click WebElement
      | systemManagement |

    And Home Click WebElement
      | user |

    And UserList Click WebElement
      | userListPage |
      | addButton    |

    And UserList Enter WebElement Multy
      | usernameInput | <usernameInput> |
      | nameInput     | <nameInput>     |
      | surnameInput  | <surnameInput>  |
      | emailInput    | <emailInput>    |
      | companyInput  | <companyInput>  |
      | jobTitleInput | <jobTitleInput> |
      | tagInput      | <tagInput>      |


    And UserList Click WebElement
      | timeZoneDropdown    |
      | timeZoneOption      |
      | languageDropdown    |
      | languageOption      |
      | landingPageDropdown |
      | landingPageOption   |
      | accessTypeDropdown  |
      | accessTypeOption    |
      | passwordSection     |


    And UserList Enter WebElement Multy
      | passwordInput        | <passwordInput>        |
      | confirmPasswordInput | <confirmPasswordInput> |



    And UserList Click WebElement
      | generalSection |
      | submitButton   |

    Then UserList positive Successfully
      | requiredMessage |


    Examples:
      | usernameInput | nameInput | surnameInput | emailInput                  | companyInput | jobTitleInput | tagInput | passwordInput | confirmPasswordInput |
      | tester1       | tester    | tester       | tester_FM_Project@gmail.com | signumtte    | tester        | QA       | 1234          | 1234                 |