Feature: Asset Library Component Operations

  Background:
    Given Home Navigate to IFM

    And Home Enter WebElement Multy
      | username | teknisyencemresu |
      | password | 1234 |

    And Home Click WebElement
      | signIn |

    Then Home positive Successfully


  Scenario: When user click on the Sample Maintenance Plan button on the detail form for the component, the maintenance plans created for the component should be displayed.

    Given Home Click WebElement
      | asset        |
      | assetLibrary |

    And Component Click WebElement
      | componentPage               |
      | component                   |
      | sampleMaintenancePlanButton |

    Then Component positive Successfully
      | sampleMaintenancePlan |

