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
  Scenario: When WO Form is opened, clicking on Component Search Box in Summary section display component list, and component should be able to be selected and added.

    Given Home Click WebElement
      | myWorkPlace |
      | myWorkList  |

    And MyWorkList Click WebElement
      | WorkOrder          |
      | componentSearchBtn |
      | componentSelection |

    Then MyWorkList positive Successfully
      | componentName |
