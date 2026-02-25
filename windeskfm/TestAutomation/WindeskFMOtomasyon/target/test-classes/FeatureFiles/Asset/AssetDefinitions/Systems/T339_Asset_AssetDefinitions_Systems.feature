Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When the Upload button on the Import System form is clicked, the file should be successfully added to the system

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems          |
      | importButton     |
      | selectFileButton |
      | fileManager      |
      | fileChosen       |
      | uploadButton     |

    Then Systems positive Successfully
      | successMessage |