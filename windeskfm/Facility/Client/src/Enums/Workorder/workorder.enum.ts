export enum TabType {
    MyWorks = "myWork",
    OurWorks = "ourWork",
    AssignedWorkOrders = "assignedWorkOrders",
    OpenWorkOrders = "openWorkOrders",
    ApproveWorkOrders = "approveWorkOrders",
    FinishedWorks = "finishedWorks",
}

export enum Priority {
    Low = "Priority1",
    Medium = "Priority2",
    High = "Priority3",
    Emergency = "Priority4",
}

export enum TaskType {
    Fault = "Fault001",
    MaterialRequest = "MaterialRequest001",
    Maintenance = "Maintenance001",
    Support = "Support001",
    AdditionalSupport = "AdditionalSupport001",
    Issue = "Issue001",
    Complaint = "Complaint001",
}

export enum IssueRequestType {
    NewRequest = "17-24-00-00-00"
}

export enum TabLabel {
    MyTasks = "myTasks",
    OurTasks = "ourTasks",
    ApproveTasks = "approveTasks",
    AllOpenTasks = "allOpenTasks",
    ApproveSentForApproval = "approveSentForApproval",
}

export enum IssueTabLabel {
    NewIssues = "New Issues",
    EmailWebCalls = "Email/Web Calls",
    ComplaintCalls = "Complaint Calls",
    MyIssues = "My Issues",
    OurIssues = "Our Issues",
    ApproveIssues = "Pending Issues",
    AllOpenIssues = "All Open Issues",
    CompletedIssues = "Completed Issues Today",
    IssuesWithCompletedWorkOrders = "Issues with Completed Work Orders",
    WorkOrdersInMyGroup = "Work Orders Directed to My Group",
    AppointmentIssues = "Appointment Issues",
    RejectedIssues = "Rejected Issues Today",
    Annex22Issues = "Annex 22 Issues",
}

export enum ComplaintTabLabel {
    MyComplaints = "MyComplaints",
    OurComplaints = "OurComplaints",
    ApproveComplaitns = "ApproveComplaitns",
    CompletedComplaints = "CompletedComplaints",
    RejectedComplaints = "RejectedComplaints",
}

export enum SLAType {
    UsageDeficiency = "usageDeficiency",
    ServiceDeficiency = "serviceDeficiency",
}

export enum SubSlaType {
    RSPP = "RSPP",
    FXPP = "FXPP",
}

export enum HelpDeskModuleType {
    Technic = "Technical",
    Support = "Support",
    All = "all", // Both Technic and Support
    Operation = "Operational", //Except Technic and Support
}

export enum IssueRequestTypeCategory {
    TECHNICAL = "Technical",
    SUPPORT = "Support",
    OPERATIONAL = "Operational",
}

export enum RequestFeatures {
    EMPLOYEE_CARD_PRINTING = "EMPLOYEE_CARD_PRINTING",
}

export enum IssueRequestTypeFeatures {
    COMPLETE_AND_CALLBACK = "COMPLETE_AND_CALLBACK",
    EMPLOYEE_CARD_PRINTING = "EMPLOYEE_CARD_PRINTING",
}

export const ID_CARD_MANAGEMENT_FEATURES = {
    NEW_CARD: "NEW_CARD",
    RENEW_CARD: "RENEW_CARD",
    REPRINT_CARD: "REPRINT_CARD",
    REVOKE_CARD: "REVOKE_CARD"
} as const

// KSH için bağlı talep açınca kapanma nedeni (YENİ TALEP AÇILDI)
export enum RelatedIssueRootCauseForClosedTask {
    OpenNewRequest = "RootCause11"
}
