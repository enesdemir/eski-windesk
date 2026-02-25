export enum SortDirection {
  Asc = "ASC",
  Desc = "DESC",
}

export enum FilterType {
  Contains = "CONTAINS",
  StartsWith = "STARTS_WITH",
  EndsWith = "ENDS_WITH",
  GreaterThan = "GT",
  LessThan = "LT",
  Matches ="MATCHES"
}

export enum Customers {
  IFM = "IFM",
  DEMO = "SIGNUMDEMO",
  AlHakeem = "ALH",
  EmlakYonetim = "EMLAKYONETIM",
  BESK= "BESK",
  KUTAHYA_HAST = "KUTAHYA-HAST",
}

export enum SourceModule {
  TechnicalHelpDesk = "TechnicalHelpDesk",
  SupportHelpDesk = "SupportHelpDesk",
  Maintenance = "Maintenance",
  HelpDesk = "HelpDesk",
  Fault = "Fault",
  AdditionalSupport = "AdditionalSupport",
  Support = "Support",
  MaterialRequest = "MaterialRequest",
  FacilityStructure = "FacilityStructure",
  // note: other source modules (menu items) can be added here 
}

export enum CustomerLabels {
  IFM = "IFM",
  WINDESK = "WINDESK",
  ALHAKEEM = "AL HAKEEM",
}


export enum ExportType {
  CSV = "csv",
  EXCEL = "xlsx",
  EMLAKYONETIM = "EMLAK YÖNETİM"
}