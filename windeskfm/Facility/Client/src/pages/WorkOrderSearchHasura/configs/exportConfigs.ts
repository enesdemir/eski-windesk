import { IFilter } from '../interfaces';

export interface ExportConfig {
    query: string;
    variables: {
        limit: number;
        offset: number;
        orderBy: Array<Record<string, string>>;
        where: Record<string, any>;
    };
    columnMapping: Record<string, string>;
    columnFormats: Record<string, string>;
}

export const getTechnicalHelpDeskExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
  query: `query Analytical_Search_TechnicalHelpDesk(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_TechnicalHelpDesk_order_by!]
    $where: analytical_Search_TechnicalHelpDesk_bool_exp
    $analyticalSearchTechnicalHelpDeskAggregateWhere2: analytical_Search_TechnicalHelpDesk_bool_exp
  ) {
    analytical_Search_TechnicalHelpDesk(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Topic
      Priority
      Location
      CreatedAt
      SLA_Due_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      SR_No
    }
  }`,
  variables: {
    limit: 1000000,
    offset: 0,
    orderBy: [
      {
        No: lazyParams.sortOrder === 1 ? "asc" : "desc",
      },
    ],
    where: {
      ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
      ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
      ...(filter?.issueRequestType && 
        filter.issueRequestType !== undefined &&
        filter.issueRequestType !== null &&
        filter.issueRequestType.length > 0 && { Topic_Code: { _in: filter?.issueRequestType } }),
      ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
      ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
      ...(filter?.createdAt && filter.createdAt.length > 0 && { 
        CreatedAt: { 
          _gte: formatDate(filter.createdAt)?.[0], 
          _lte: formatDate(filter.createdAt)?.[1] 
        } 
      }),
      ...(filter?.woCategory && { Topic_Code: { _eq: filter?.issueRequestType } }),
      ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
      ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
      ...(filter?.assignedGroup && { Assigned_Group_Id: { _in: [filter?.assignedGroup?.toString()] } }),
    },
  },
  columnMapping: {
    "No": "Task No",
    "Summary": "Summary",
    "Status1": "Status",
    "Topic": "Request Type",
    "Priority": "Priority",
    "Location": "Location",
    "CreatedAt": "Created Date",
    "SLA_Due_Date": "SLA Due Date",
    "RequestedBy": "Requested By",
    "Assigned_User": "Assigned User",
    "Assigned_Group": "Assigned Group",
    "SR_No": "SR No",
  },
  columnFormats: {}
}); 

export const getSupportHelpDeskExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query Analytical_Search_SupportHelpDesk(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_SupportHelpDesk_order_by!]
    $where: analytical_Search_SupportHelpDesk_bool_exp
    $analyticalSearchSupportHelpDeskAggregateWhere2: analytical_Search_SupportHelpDesk_bool_exp
  ) {
    analytical_Search_SupportHelpDesk(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Topic
      Priority
      Location
      CreatedAt
      SLA_Due_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      SR_No
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.issueRequestType &&
                filter.issueRequestType !== undefined &&
                filter.issueRequestType !== null &&
                filter.issueRequestType.length > 0 && { Topic_Code: { _in: filter?.issueRequestType } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.woCategory && { Topic_Code: { _eq: filter?.issueRequestType } }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _in: [filter?.assignedGroup?.toString()] } }),
        },
    },
    columnMapping: {
      "No": "Task No",
      "Summary": "Summary",
      "Status1": "Status",
      "Topic": "Request Type",
      "Priority": "Priority",
      "Location": "Location",
      "CreatedAt": "Created Date",
      "SLA_Due_Date": "SLA Due Date",
      "RequestedBy": "Requested By",
      "Assigned_User": "Assigned User",
      "Assigned_Group": "Assigned Group",
      "SR_No": "SR No",
    },
    columnFormats: {}
}); 

export const getOperationCenterExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query Analytical_Search_OperationCenter(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_OperationCenter_order_by!]
    $where: analytical_Search_OperationCenter_bool_exp
    $analytical_Search_OperationCenterAggregateWhere2: analytical_Search_OperationCenter_bool_exp
  ) {
    analytical_Search_OperationCenter(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Assigned_User
      Assigned_Group
      Status1
      RequestedBy
      Topic
      CreatedAt
      Location
      Priority
      SLA_Due_Date
      SR_No
      Type
      WorkSpace
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.issueRequestType &&
                filter.issueRequestType !== undefined &&
                filter.issueRequestType !== null &&
                filter.issueRequestType.length > 0 && { Topic_Code: { _in: filter?.issueRequestType } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _in: [filter?.assignedGroup?.toString()] } }),
        },
    },
    columnMapping: {
      "No": "Task No",
      "Summary": "Summary",
      "Status1": "Status",
      "Topic": "Request Type",
      "Priority": "Priority",
      "Location": "Location",
      "CreatedAt": "Created Date",
      "SLA_Due_Date": "SLA Due Date",
      "RequestedBy": "Requested By",
      "Assigned_User": "Assigned User",
      "Assigned_Group": "Assigned Group",
      "SR_No": "SR No",
    },
    columnFormats: {}
});

export const getFaultExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query analytical_Search_Fault(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_Fault_order_by!]
    $where: analytical_Search_Fault_bool_exp
    $analytical_Search_FaultAggregateWhere2: analytical_Search_Fault_bool_exp
  ) {
    analytical_Search_Fault(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Request_Type
      Priority
      Location
      Component
      CreatedAt
      SLA_Due_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      SR_No
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.faultRequestType &&
                filter.faultRequestType !== undefined &&
                filter.faultRequestType !== null &&
                filter.faultRequestType.length > 0 && { Request_Type_Code: { _in: filter?.faultRequestType } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
          ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
          ...(filter?.requestedComponents && { Component_Id: { _eq: filter?.requestedComponents } }),
        },
    },
    columnMapping: {
        "No": "Task No",
        "Summary": "Summary",
        "Status1": "Status",
        "Request_Type": "Request Type",
        "Priority": "Priority",
        "Location": "Location",
        "Component": "Component",
        "CreatedAt": "Created Date",
        "SLA_Due_Date": "SLA Due Date",
        "Assigned_User": "Assigned User",
        "Assigned_Group": "Assigned Group",
        "RequestedBy": "Requested By",
        "SR_No": "SR No",
    },
    columnFormats: {}
});

export const getMaintenanceExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query analytical_Search_Maintenance(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_Maintenance_order_by!]
    $where: analytical_Search_Maintenance_bool_exp
    $analytical_Search_MaintenanceAggregateWhere2: analytical_Search_Maintenance_bool_exp
  ) {
    analytical_Search_Maintenance(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Priority
      CreatedAt
      Target_End_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      Plan_Name
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
        },
    },
    columnMapping: {
        "No": "Task No",
        "Summary": "Summary",
        "Status1": "Status",
        "Priority": "Priority",
        "CreatedAt": "Created Date",
        "Target_End_Date": "Target End Date",
        "RequestedBy": "Requested By",
        "Assigned_User": "Assigned User",
        "Assigned_Group": "Assigned Group",
        "Plan_Name": "Plan Name"
    },
    columnFormats: {}
});

export const getAdditionalSupportExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query analytical_Search_AdditionalSupport(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_AdditionalSupport_order_by!]
    $where: analytical_Search_AdditionalSupport_bool_exp
    $analytical_Search_AdditionalSupportAggregateWhere2: analytical_Search_AdditionalSupport_bool_exp
  ) {
    analytical_Search_AdditionalSupport(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Request_Type
      Priority
      Location
      CreatedAt
      SLA_Due_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      SR_No
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.additionalRequestType &&
                filter.additionalRequestType !== undefined &&
                filter.additionalRequestType !== null &&
                filter.additionalRequestType.length > 0 && { Request_Type_Code: { _in: filter?.additionalRequestType } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.requestedSpaces && { Location_Id: { _eq: Number(filter?.requestedSpaces) } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
        },
    },
    columnMapping: {
        "No": "Task No",
        "Summary": "Summary",
        "Status1": "Status",
        "Request_Type": "Request Type",
        "Priority": "Priority",
        "Location": "Location",
        "CreatedAt": "Created Date",
        "SLA_Due_Date": "SLA Due Date",
        "RequestedBy": "Requested By",
        "Assigned_User": "Assigned User",
        "Assigned_Group": "Assigned Group",
        "SR_No": "SR No",
    },
    columnFormats: {}
});

export const getSupportExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query analytical_Search_Support(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_Support_order_by!]
    $where: analytical_Search_Support_bool_exp
    $analytical_Search_SupportAggregateWhere2: analytical_Search_Support_bool_exp
  ) {
    analytical_Search_Support(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      Priority
      CreatedAt
      Target_End_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      Plan_Name
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.priority && { Priority_Code: { _eq: filter?.priority } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
        },
    },
    columnMapping: {
        "No": "Task No",
        "Summary": "Summary",
        "Status1": "Status",
        "Priority": "Priority",
        "CreatedAt": "Created Date",
        "Target_End_Date": "Target End Date",
        "RequestedBy": "Requested By",
        "Assigned_User": "Assigned User",
        "Assigned_Group": "Assigned Group",
        "Plan_Name": "Plan Name"
    },
    columnFormats: {}
});

export const getMaterialRequestExportConfig = (filter: IFilter, lazyParams: any, formatDate: (dates: string[] | null) => string[] | null): ExportConfig => ({
    query: `query analytical_Search_MaterialRequest(
    $limit: Int!
    $offset: Int!
    $orderBy: [analytical_Search_MaterialRequest_order_by!]
    $where: analytical_Search_MaterialRequest_bool_exp
    $analytical_Search_MaterialRequestAggregateWhere2: analytical_Search_MaterialRequest_bool_exp
  ) {
    analytical_Search_MaterialRequest(where: $where, limit: $limit, offset: $offset, order_by: $orderBy) {
      No
      Summary
      Status1
      CreatedAt
      SLA_Due_Date
      RequestedBy
      Assigned_User
      Assigned_Group
      SR_No
    }
  }`,
    variables: {
        limit: 1000000,
        offset: 0,
        orderBy: [
            {
                No: lazyParams.sortOrder === 1 ? "asc" : "desc",
            },
        ],
        where: {
            ...(filter?.taskCode && { No: { _eq: filter?.taskCode } }),
            ...(filter?.status && { Status1_Id: { _eq: filter?.status } }),
            ...(filter?.createdAt && filter.createdAt.length > 0 && {
                CreatedAt: {
                    _gte: formatDate(filter.createdAt)?.[0],
                    _lte: formatDate(filter.createdAt)?.[1]
                }
            }),
            ...(filter?.requestedBy && { RequestedBy_Reference: { _eq: filter?.requestedBy } }),
            ...(filter?.assignedUser && { Assigned_User_Reference: { _eq: filter?.assignedUser } }),
            ...(filter?.assignedGroup && { Assigned_Group_Id: { _eq: filter?.assignedGroup?.toString() } }),
        },
    },
    columnMapping: {
        "No": "Task No",
        "Summary": "Summary",
        "Status1": "Status",
        "CreatedAt": "Created Date",
        "SLA_Due_Date": "SLA Due Date",
        "RequestedBy": "Requested By",
        "Assigned_User": "Assigned User",
        "Assigned_Group": "Assigned Group",
        "SR_No": "SR No",
    },
    columnFormats: {}
}); 