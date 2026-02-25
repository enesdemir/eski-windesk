Feature: Systems Operations

  Background:
    Given Home Navigate to IFM
    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |
    Then Home positive Successfully


  Scenario: When the Select File button on the Import System form is clicked, the file manager should open and the file should be uploaded.

    Given Home Click WebElement
      | asset            |
      | assetDefinitions |

    And Systems Click WebElement
      | systems          |
      | importButton     |
      | selectFileButton |

    Then Systems positive Successfully
      | fileManager |