// src/hooks/useMenuConfig.ts
import env from "@env";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import { RoleAccessMap } from "./roleConfig";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useAppSelector } from "./app/hook";
import { Navigate } from "react-router-dom";
import { MenuRole } from "./Enums/User/user.enum";

const useMenuConfig = () => {
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const callCenterFlag = useFeatureFlag("call_center_enable");
  const spaceModificationFlag = useFeatureFlag("space_modification_flag");
  const spaceListFlag = useFeatureFlag("space_list_enable");
  const siteManagementMenu = useFeatureFlag("site_management_menu");
  const operationCenterFlag = useFeatureFlag("operation_center_enable");
  const technicalServicesFlag = useFeatureFlag("technical_services_enable");
  const supportServicesFlag = useFeatureFlag("support_services_enable");
  const materialWarehouseFlag = useFeatureFlag("material_warehouse_enable");
  const employeeCardV2Flag = useFeatureFlag("employee_card_v2");
  const auth: any = useAppSelector((state) => state.auth);
  const userRealmRoles = auth?.auth?.realmRoles;
  const userRoles = userRealmRoles ? userRealmRoles.concat(auth.auth.roles) : auth.auth.roles;

  const has = (r: MenuRole) => (userRoles ?? []).includes(r);
  const hasAny = (...rs: MenuRole[]) => rs.some(has);

  const isEndUser = has(MenuRole.EndUser);
  const isAdmin = hasAny(MenuRole.Admin, MenuRole.SystemAdmin);

  const menuSiteEndUser = [
    {
      label: "Home Page",
      to: "/",
      component: "SiteHome",
      roles: RoleAccessMap["end-user"],
    },
    {
      label: "Complaints and Requests",
      to: "/",
      component: "UnderConstructionPage",
      roles: RoleAccessMap["end-user"],
    },
    {
      label: "Financial Reports",
      to: "/",
      component: "UnderConstructionPage",
      roles: RoleAccessMap["end-user"],
    },
    {
      label: "Settings",
      to: "/",
      component: "UnderConstructionPage",
      roles: RoleAccessMap["end-user"],
    },
    {
      label: "İletişim",
      to: "/",
      component: "UnderConstructionPage",
      roles: RoleAccessMap["end-user"],
    },
  ];
  const menuEYConfig = [
    {
      label: "Business Management",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Management Operations",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Site/Facility List",
                to: "/sites",
                component: "SitesPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              // {
              //   label: "Communication",
              //   to: "/site-communication",
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["emlak-yonetim"],
              // },
              // {
              //   label: "Digital Twin",
              //   to: "/site-digital-twin",
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["emlak-yonetim"],
              // },
              // {
              //   label: "Reports",
              //   to: "/",
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["emlak-yonetim"],
              // },
              {
                label: "All Facility Structure",
                to: "/architectureSite",
                component: "SetSiteAllFacilityStructure",
                roles: RoleAccessMap["architecture"],
              },
              {
                label: "Site/Facility Plan",
                to: "/site-plan",
                component: "SitePlan",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Site SmplrSpace Plans",
                to: "/site-plans-list",
                component: "SitePlan",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Units",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Unit List",
                to: "/independent-sections",
                component: "IndependentSectionListPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Exemption",
                to: "/site-exemption",
                component: "",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Announcements & Surveys",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Announcements & News",
                to: "/announcements-and-news",
                component: "AnnouncementAndNewsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Surveys",
                to: "/lime-survey",
                component: "LimeSurveyPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    {
      label: "Budget Management",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Budget Preparation",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Site Budget",
                to: "/site-budgets",
                component: "SiteBudgetsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Budget Templates",
                to: "/budget-trees",
                component: "BudgetTreePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Budget Equations",
                to: "/budget-equations",
                component: "BudgetEquationPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Accrual Management",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Accruals",
                to: "/",
                component: "SiteBudgetsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        // [
        //   {
        //     label: "Budgets",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Approved Budgets",
        //         to: "/",
        //         component: "SitesPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Budget-Actual",
        //         to: "/",
        //         component: "SitesPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        // ],
      ],
    },
    // {
    //   label: "Procurement Management",
    //   className: "main-menu",
    //   roles: RoleAccessMap["emlak-yonetim"],
    //   items: [
    //     [
    //       {
    //         label: "Procurement",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Purchase Requests",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Procurement Transactions",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Delivery Transactions",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Contracts",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Supplier Contract",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Definitions",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Supplier Company",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Company Accruals",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Accrual List",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Company Collection",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Company Reconciliation",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Collateral Bond",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Inventory Management",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Inventory Lists",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Search",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //   ],
    // },
    // {
    //   label: "Financial Management",
    //   className: "main-menu",
    //   roles: RoleAccessMap["emlak-yonetim"],
    //   items: [
    //     [
    //       {
    //         label: "Payment Management",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Instruction List",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Payment List",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Completed Payments",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Income – Expenses",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Site / Facility List",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //       {
    //         label: "Cost center",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Cost Centers",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Cost Center Definition",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Opening / Transfer Transactions",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Residence Opening / Transfer Balance",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Transferred Enforcement",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Opening Voucher",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Opening Voucher Payments",
    //             to: "/",
    //             component: "SitesPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //   ],
    // },
    {
      label: "Human Resources",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Job Applications",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Application List",
                to: "/job-applications",
                component: "JobApplications",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Job Application Flow",
                to: "/job-application-flow",
                component: "JobApplicationFlow",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Stage Tasks",
                to: "/stage-tasks",
                component: "StageTasks",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              // {
              //   label: "Application Search",
              //   to: "/site-todo-list-search",
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["emlak-yonetim"],
              // },
            ],
          },
          // {
          //   label: "Personnel Leave Management",
          //   roles: RoleAccessMap["emlak-yonetim"],
          //   items: [
          //     {
          //       label: "Leave Requests",
          //       to: "/site-todo-list",
          //       component: "UnderConstructionPage",
          //       roles: RoleAccessMap["emlak-yonetim"],
          //     },
          //     {
          //       label: "Annual Leave Tracking",
          //       to: "/site-todo-list-search",
          //       component: "UnderConstructionPage",
          //       roles: RoleAccessMap["emlak-yonetim"],
          //     },
          //   ],
          // },
        ],
        // [
        //   {
        //     label: "Personnel Transactions",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Board Member Transactions",
        //         to: "/site-todo-list",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Personnel Records",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Phone Lines",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Message Sending",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        // ],
        // [
        //   {
        //     label: "Personnel Payment Transactions",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Payment Requests",
        //         to: "/site-todo-list",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Expense Requests",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Advance Requests",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Subscription Deductions",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        // ],
        // [
        //   {
        //     label: "Personnel Social Security Transactions",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Payroll Data Preparation",
        //         to: "/site-todo-list",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Enforcement Deduction Tracking",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        //   {
        //     label: "Headquarters Management",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Organization Chart",
        //         to: "/site-todo-list",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //       {
        //         label: "Region – Assignment",
        //         to: "/site-todo-list-search",
        //         component: "UnderConstructionPage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        // ],
      ],
    },
    {
      label: "Employee Management",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Employee Transactions",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Employee List",
                to: "/employee",
                component: "EmployeeTable",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Employee Companies",
                to: "/employee-companies",
                component: "CompanyTable",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "ID Card",
                to: "/",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Duty Region",
                to: "/",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Timekeeping Transactions",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Shift Definition",
                to: "/shift-definitions",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },

              {
                label: "Timekeeping",
                to: "/site-time-attendance",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    technicalServicesFlag && {
      label: "Technical Services",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Service Requests",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: "/help-desk-dashboard/technic",
                component: "TechnichHelpDeskDashboardPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: "/technical-work-list",
                component: "TechnicalHelpDeskPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.Issue}/${SourceModule.TechnicalHelpDesk}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Work Orders",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Technical",
                component: "TechnicalTaskTreePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Fault}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.Fault}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Maintenance",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Technical",
                component: "TechnicalTaskTreePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Maintenance}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.Maintenance}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Maintenance Schedule",
                to: "/maintenance-schedule",
                component: "MaintananceSchedulePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Maintenance Plan",
                to: "/maintenance-planning",
                component: "MaintenancePlanningPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Maintenance Checklist",
                to: "/checklist/Maintenance",
                component: "CheckListPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    {
      label: "Asset Management",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Assets",
            roles: RoleAccessMap["assets"],
            items: [
              {
                label: "Components-Menu",
                to: "/asset-components",
                component: "ComponentPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Systems",
                to: "/asset-system",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Asset Library",
                to: "/asset-library",
                component: "AssetLibrary",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Definitions",
            roles: RoleAccessMap["asset-definitions-header"],
            items: [
              {
                label: "Asset Definitions",
                to: "/asset-definitions",
                component: "AssetDefinitionsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Asset Location",
                to: "/asset-location",
                component: "BMSActionsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "BMS Alarm Actions",
                to: "/bms-alarm-actions",
                component: "BMSActionsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    materialWarehouseFlag && {
      label: "Material & Warehouse",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Requests",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Material Requests",
                to: `/task-list/${TaskType.MaterialRequest}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.MaterialRequest}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Material",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Spare Part",
                to: "/spares",
                component: "SparePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Consumables",
                to: "/consumables",
                component: "ResourcesPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        // [
        //   {
        //     label: "Warehouse",
        //     roles: RoleAccessMap["emlak-yonetim"],
        //     items: [
        //       {
        //         label: "Warehouse Definitions",
        //         to: "/warehouse",
        //         component: "WarehousePage",
        //         roles: RoleAccessMap["emlak-yonetim"],
        //       },
        //     ],
        //   },
        // ],
        [
          {
            label: "Warehouse",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Warehouse Operations",
                to: "/warehouse-operations",
                component: "WarehouseOperationsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    supportServicesFlag && {
      label: "Support Services",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Service Requests",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: "/help-desk-dashboard/support",
                component: "SupportHelpDeskDashboardPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: "/support-work-list",
                component: "SupportHelpDeskPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.Issue}/${SourceModule.SupportHelpDesk}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Support Tasks",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Support",
                component: "TaskTreePage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.AdditionalSupport}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.AdditionalSupport}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Planned Support",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Dashboard",
                to: `/task-list/${TaskType.Support}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Support}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: `/workorder-search/${TaskType.AdditionalSupport}`,
                component: "WorkOrderSearchPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Support Schedule",
                to: "/support-schedule",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Support Plan",
                to: "/support-plan",
                component: "SupportServicesPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Support Checklist",
                to: "/checklist/Support",
                component: "CheckListPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    {
      label: "Communication Center",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "Call Center",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Call Reception",
                to: "/operation-call-center",
                component: "CallCenterPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Call Task Lists",
                to: "/",
                component: "CallCenterPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Call Search",
                to: "/",
                component: "CallCenterPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Help Desk",
            roles: RoleAccessMap["backoffice"],
            items: [
              {
                label: "Help Desk",
                to: "/help-desk",
                component: "HelpDeskPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Dashboard",
                to: "/help-desk-dashboard/operation",
                component: "OperationHelpDeskDashboardPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "SLA Tracking",
                to: "/backoffice-sla-tracking",
                component: "slamonitoring",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Search",
                to: "/help-desk-search",
                component: "HelpDeskSearchPage",
                roles: RoleAccessMap["help-desk-search"],
              },
              {
                label: "Service Performance",
                to: "/backoffice-service-performance",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Survey",
                to: "/backoffice-survey",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    // {
    //   label: "Audit Management",
    //   className: "main-menu",
    //   roles: RoleAccessMap["emlak-yonetim"],
    //   items: [
    //     [
    //       {
    //         label: "Audit Plan",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Audit Plan List",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Audit Questions",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Audit Workflow",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //     [
    //       {
    //         label: "Audits",
    //         roles: RoleAccessMap["emlak-yonetim"],
    //         items: [
    //           {
    //             label: "Ongoing Audits",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Completed Audits",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //           {
    //             label: "Audit Report",
    //             to: "/",
    //             component: "UnderConstructionPage",
    //             roles: RoleAccessMap["emlak-yonetim"],
    //           },
    //         ],
    //       },
    //     ],
    //   ],
    // },
    // {
    //   label: "Reports",
    //   className: "main-menu",
    //   roles: RoleAccessMap["emlak-yonetim"],
    //   items: [],
    // },
    {
      label: "Workflow Management",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "SLA Management",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "SLA Definition",
                to: "/sla",
                component: "SLAPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "SLA Calendar",
                to: "/sla-calendar",
                component: "SlaCalendarPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "SLA Penalty Parameters",
                to: "/sla-penalty-parameters",
                component: "SLAPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Templates",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "e-mail",
                to: "/notification-template/email",
                component: "Email",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Mobile-Menu",
                to: "/notification-template/mobile",
                component: "MobileNotificationTemplate",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "SMS",
                to: "/sms-templates",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],

        [
          {
            label: "Workflows",
            roles: RoleAccessMap["emlak-yonetim"],

            items: [
              {
                label: "Site List",
                to: "/sites-technical",
                component: "SiteTechnicalDetailsPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    {
      label: "System Administration",
      className: "main-menu",
      roles: RoleAccessMap["emlak-yonetim"],
      items: [
        [
          {
            label: "General Settings",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Company Information",
                to: "/site-company",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Language Settings",
                to: "/site-languages-settings",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Time & Date Settings",
                to: "/site-time-date-settings",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
          {
            label: "IoT",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "BMS",
                to: "/bms-integration",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "IoT",
                to: "/iot-integration",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
        [
          {
            label: "Users and Roles",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "User Management",
                to: "/user-management",
                component: "UserTable",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Role Management",
                to: "/role-management",
                component: "AdminPanelPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
          {
            label: "System Classifications",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "Management",
                to: "/work-order-classifications",
                component: "WorkOrderClassificationTree",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "User",
                to: "/user-classifications",
                component: "UserClassificationTree",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Employee-Menu",
                to: "/employee-classifications",
                component: "EmployeeClassificationTree",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],

        [
          {
            label: "Diğer",
            roles: RoleAccessMap["emlak-yonetim"],
            items: [
              {
                label: "SMS Account Login",
                to: "/site-sms-account",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Email Account",
                to: "/site-email-account",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Email System Notification Template",
                to: "/site-email-template",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "Mobile System Notification Template",
                to: "/site-mobile-template",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
              {
                label: "SMS System Notification Template",
                to: "/site-sms-template",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["emlak-yonetim"],
              },
            ],
          },
        ],
      ],
    },
    // {
    //   label: "Visitor Management",
    //   className: "main-menu",
    //   to: "/visitor-tracking",
    //   component: "SiteVisitorTrackingPage",
    //   roles: RoleAccessMap["emlak-yonetim"],
    // },
  ].filter(Boolean);

  const menuConfig = [
    technicalServicesFlag && {
      label: "Technical Services",
      className: "main-menu",
      roles: RoleAccessMap["tecnical-services"],
      items: [
        customerCode !== Customers.AlHakeem
          ? [
              {
                label: "Service Requests",
                roles: RoleAccessMap["technical-services-request"],
                items: [
                  {
                    label: "Dashboard",
                    to: "/help-desk-dashboard/technic",
                    component: "TechnichHelpDeskDashboardPage",
                    roles: RoleAccessMap["help-desk-dashboard/technic"],
                  },
                  {
                    label: "Work List",
                    to: "/technical-work-list",
                    component: "TechnicalHelpDeskPage",
                    roles: RoleAccessMap["support-work-list"],
                  },
                  {
                    //WORKORDER SEARCH HASURA PAGE TEHNICAL HELP DESK SEARCH
                    label: "Search",
                    to: `/technical-help-desk-search`,
                    component: "TechnicalHelpDeskSearchPage",
                    roles: RoleAccessMap["technical-help-desk-search"],
                  },
                ],
              },
            ]
          : [],
        [
          {
            label: "Work Orders",
            roles: RoleAccessMap["reactive-support-work-orders"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Technical",
                component: "TechnicalTaskTreePage",
                roles: RoleAccessMap["task-tree/Technical"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Fault}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["task-list/:taskType"],
              },
              {
                label: "Search",
                to: `/fault-task-search`,
                component: "FaultTaskSearchPage",
                roles: RoleAccessMap["fault-task-search"],
              },
            ],
          },
        ],
        [
          {
            label: "Maintenance",
            roles: RoleAccessMap["preventive-maintenance"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Technical",
                component: "TechnicalTaskTreePage",
                roles: RoleAccessMap["task-tree/Technical"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Maintenance}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["task-list/:taskType"],
              },
              {
                label: "Search",
                to: `/maintenance-tasks-search`,
                component: "MaintenanceTasksSearchPage",
                roles: RoleAccessMap["maintenance-tasks-search"],
              },
              {
                label: "Maintenance Schedule",
                to: "/maintenance-schedule",
                component: "MaintananceSchedulePage",
                roles: RoleAccessMap["maintenance-schedule"],
              },
              {
                label: "Maintenance Plan",
                to: "/maintenance-planning",
                component: "MaintenancePlanningPage",
                roles: RoleAccessMap["maintenance-planning"],
              },
              {
                label: "Maintenance Checklist",
                to: "/checklist/Maintenance",
                component: "CheckListPage",
                roles: RoleAccessMap["checklist/:type"],
              },
            ],
          },
        ],
      ],
    },

    //bu menu tamamlandı
    supportServicesFlag && {
      label: "Support Services",
      className: "main-menu",
      roles: RoleAccessMap["support-services"],
      items: [
        [
          {
            label: "Service Requests",
            roles: RoleAccessMap["supports-service-requests"],
            items: [
              {
                label: "Dashboard",
                to: "/help-desk-dashboard/support",
                component: "SupportHelpDeskDashboardPage",
                roles: RoleAccessMap["help-desk-dashboard/support"],
              },
              {
                label: "Work List",
                to: "/support-work-list",
                component: "SupportHelpDeskPage",
                roles: RoleAccessMap["support-work-list"],
              },
              {
                label: "Search",
                to: `/support-help-desk-search`,
                component: "SupportHelpDeskSearchPage",
                roles: RoleAccessMap["support-help-desk-search"],
              },
            ],
          },
        ],
        [
          {
            label: "Support Tasks",
            roles: RoleAccessMap["support-service-tasks"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Support",
                component: "TaskTreePage",
                roles: RoleAccessMap["task-tree/Support"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.AdditionalSupport}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["task-list/:taskType"],
              },
              {
                label: "Search",
                to: `/additional-support-task-search`,
                component: "AdditionalSupportTasksSearchPage",
                roles: RoleAccessMap["additional-support-task-search"],
              },
            ],
          },
        ],
        [
          {
            label: "Planned Support",
            roles: RoleAccessMap["planned-support"],
            items: [
              {
                label: "Dashboard",
                to: "/task-tree/Support",
                component: "TaskTreePage",
                roles: RoleAccessMap["task-tree/Support"],
              },
              {
                label: "Work List",
                to: `/task-list/${TaskType.Support}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["task-list/:taskType"],
              },
              {
                label: "Search",
                to: `/planned-support-task-search`,
                component: "PlannedSupportTasksSearchPage",
                roles: RoleAccessMap["planned-support-task-search"],
              },
              {
                label: "Support Schedule",
                to: "/support-schedule",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["support-schedule"],
              },
              {
                label: "Support Plan",
                to: "/support-plan",
                component: "SupportServicesPage",
                roles: RoleAccessMap["support-plan"],
              },
              {
                label: "Support Checklist",
                to: "/checklist/Support",
                component: "CheckListPage",
                roles: RoleAccessMap["checklist/:type"],
              },
            ],
          },
        ],
      ],
    },

    operationCenterFlag && {
      label: "Operation Center",
      className: "main-menu",
      roles: RoleAccessMap["operation-center"],
      items: [
        [
          {
            label: "Operation",
            roles: RoleAccessMap["operation-help-desk"],
            items: [
              {
                label: "Dashboard",
                to: "/help-desk-dashboard/operation",
                component: "OperationHelpDeskDashboardPage",
                roles: RoleAccessMap["help-desk-dashboard/operation"],
              },
              // callCenterFlag && {
              //   label: "Call Center",
              //   to: "/operation-call-center",
              //   component: "CallCenterPage",
              //   roles: RoleAccessMap["operation-call-center"],
              // },
              {
                label: "Help Desk",
                to: "/help-desk",
                component: "HelpDeskPage",
                roles: RoleAccessMap["help-desk"],
              },
              callCenterFlag && {
                label: "Complaint",
                to: "/complaint-list",
                component: "ComplaintListPage",
                roles: RoleAccessMap["help-desk"],
              },
              {
                label: "Search",
                to: "/help-desk-search",
                component: "HelpDeskSearchPage",
                roles: RoleAccessMap["help-desk-search"],
              },
            ].filter(Boolean),
          },
        ],
        [
          {
            label: "Backoffice",
            roles: RoleAccessMap["backoffice"],
            items: [
              {
                label: "SLA Tracking",
                to: "/backoffice-sla-tracking",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["backoffice-sla-tracking"],
              },
              {
                label: "Service Performance",
                to: "/backoffice-service-performance",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["backoffice-service-performance"],
              },
              {
                label: "Survey",
                to: "/backoffice-survey",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["backoffice-survey"],
              },
            ],
          },
        ],
      ],
    },

    //bu menu tamamlandı
    materialWarehouseFlag && {
      label: "Material & Warehouse",
      className: "main-menu",
      roles: RoleAccessMap["material-warehouse-management"],
      items: [
        [
          {
            label: "Requests",
            roles: RoleAccessMap["material-requests"],
            items: [
              {
                label: "Material Requests",
                to: `/task-list/${TaskType.MaterialRequest}`,
                component: "WorkOrderGraphQLPage",
                roles: RoleAccessMap["task-list/:taskType"],
              },
              {
                //todo burayu sor
                label: "Search",
                to: `/material-request-task-search`,
                component: "MaterialRequestTaskSearchPage",
                roles: RoleAccessMap["material-request-task-search"],
              },
            ],
          },
        ],
        [
          {
            label: "Material",
            roles: RoleAccessMap["material-management"],
            items: [
              {
                label: "Spare Part",
                to: "/spares",
                component: "SparePage",
                roles: RoleAccessMap["spare-part-management"],
              },
              {
                label: "Consumables",
                to: "/consumables",
                component: "ResourcesPage",
                roles: RoleAccessMap["consumable-management"],
              },
            ],
          },
        ],
        // [
        //   {
        //     label: "Warehouse",
        //     roles: RoleAccessMap["warehouse-management"],
        //     items: [
        //       {
        //         label: "Warehouse Definitions",
        //         to: "/warehouse",
        //         component: "WarehousePage",
        //         roles: RoleAccessMap["warehouse"],
        //       },
        //     ],
        //   },
        // ],

        [
          {
            label: "Warehouse",
            roles: RoleAccessMap["warehouse-management"],
            items: [
              {
                label: "Warehouse Operations",
                to: "/warehouse-operations",
                component: "WarehouseOperationsPage",
                roles: RoleAccessMap["warehouse"],
              },
              {
                label: "Stock Threshold Values ​​& Alarm Management",
                to: "/stock-threshold",
                component: "WarehouseOperationsPage",
                roles: RoleAccessMap["warehouse"],
              },
            ],
          },
        ],
      ],
    },

    //bu menu tamamlandı
    {
      label: "Asset Management",
      className: "main-menu",
      roles: RoleAccessMap["asset-management"],
      items: [
        [
          {
            label: "Assets",
            roles: RoleAccessMap["assets"],
            items: [
              {
                label: "Components-Menu",
                to: "/asset-components",
                component: "ComponentPage",
                roles: RoleAccessMap["asset-components"],
              },
              {
                label: "Systems",
                to: "/asset-system",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["asset-system"],
              },
              {
                label: "Asset Library",
                to: "/asset-library",
                component: "AssetLibrary",
                roles: RoleAccessMap["asset-library"],
              },
            ],
          },
        ],
        [
          {
            label: "Component Sticker Management",
            roles: RoleAccessMap["component-sticker-builder"],
            items: [
              {
                label: "Component Sticker Builder",
                to: "/component-sticker-builder",
                component: "ComponentStickerEditor",
                roles: RoleAccessMap["component-sticker-builder"],
              },
              {
                label: "Batch Print Stickers",
                to: "/component-batch-print-stickers",
                component: "ComponentBatchPrintStickers",
                roles: RoleAccessMap["component-sticker-builder"],
              },
              {
                label: "Template Management",
                to: "/component-template-management",
                component: "ComponentTemplateManagement",
                roles: RoleAccessMap["component-sticker-builder"],
              },
            ],
          },
        ],
        [
          {
            label: "Definitions",
            roles: RoleAccessMap["asset-definitions-header"],
            items: [
              {
                label: "Asset Definitions",
                to: "/asset-definitions",
                component: "AssetDefinitionsPage",
                roles: RoleAccessMap["asset-definitions"],
              },
              {
                label: "Asset Location",
                to: "/asset-location",
                component: "BMSActionsPage",
                roles: RoleAccessMap["asset-location"],
              },
              {
                label: "BMS Alarm Actions", // (BMS 1. tab is Asset Location and 2. tab is BMS Alarm Actions)
                to: "/bms-alarm-actions",
                component: "BMSActionsPage",
                roles: RoleAccessMap["bms-alarm-actions"],
              },
            ],
          },
        ],
      ],
    },

    {
      label: customerCode === Customers.EmlakYonetim ? "Dwelling Unit" : "Space Management",
      className: "main-menu",
      roles: RoleAccessMap["space-management"],
      items: [
        [
          {
            label: customerCode === Customers.EmlakYonetim ? "Definitions" : "Space Definitions",
            roles: RoleAccessMap["space-definitions"],
            items: [
              {
                label: customerCode === Customers.EmlakYonetim ? "Classifications" : "Space Classifications",
                to: "/space-classifications",
                component: "FacilityClassificationTree",
                roles: RoleAccessMap["space-classifications"],
              },
              {
                label: "Zone Definitions",
                to: "/zone",
                component: "Zone",
                roles: RoleAccessMap["zone"],
              },
              {
                label: "Facility Structure",
                to: "/architecture",
                component: "SetFacilityStructureLazy",
                roles: RoleAccessMap["architecture"],
              },
              spaceListFlag && {
                label: "Space List",
                to: "/space-list",
                component: "FacilityStructureNew",
                roles: RoleAccessMap["space-list"],
              },
            ].filter(Boolean),
          },
        ],

        customerCode !== Customers.AlHakeem
          ? [
              {
                label: "Sticker Management",
                roles: RoleAccessMap["space-sticker-builder"],
                items: [
                  {
                    label: "Space Sticker Builder",
                    to: "/space-sticker-builder",
                    component: "SpaceStickerEditor",
                    roles: RoleAccessMap["space-sticker-builder"],
                  },
                  {
                    label: "Template Management",
                    to: "/template-management",
                    component: "TemplateManagement",
                    roles: RoleAccessMap["space-sticker-builder"],
                  },
                  {
                    label: "Batch Print Stickers",
                    to: "/batch-print-stickers",
                    component: "BatchPrintStickers",
                    roles: RoleAccessMap["space-sticker-builder"],
                  },
                ],
              },
            ]
          : [],
        [
          spaceModificationFlag && {
            label: "Space Modification",
            roles: RoleAccessMap["space-modification"],
            items: [
              {
                label: "Merge Spaces",
                to: "/merge-space",
                component: "JointSpace",
                roles: RoleAccessMap["merge-space"],
              },
              {
                label: "Split Spaces",
                to: "/split-spaces",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["split-spaces"],
              },
            ],
          },
        ].filter(Boolean),
      ],
    },

    customerCode !== Customers.IFM && {
      label: "Employee Management",
      className: "main-menu",
      roles: RoleAccessMap["employee-management"],
      items: [
        [
          {
            label: "Job Applications",
            roles: RoleAccessMap["employee"],
            items: [
              {
                label: "Application List",
                to: "/job-applications",
                component: "JobApplications",
                roles: RoleAccessMap["employee"],
              },
              {
                label: "Job Application Flow",
                to: "/job-application-flow",
                component: "JobApplicationFlow",
                roles: RoleAccessMap["employee"],
              },
              {
                label: "Stage Tasks",
                to: "/stage-tasks",
                component: "StageTasks",
                roles: RoleAccessMap["employee"],
              },
              // {
              //   label: "Application Search",
              //   to: "/site-todo-list-search",
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["emlak-yonetim"],
              // },
            ],
          },
        ],
        [
          {
            label: "Employees",
            roles: RoleAccessMap["employee-header"],
            items: [
              {
                label: "Employee List",
                to: "/employee",
                component: "EmployeeTable",
                roles: RoleAccessMap["employee"],
              },
              {
                label: "Employee Companies",
                to: "/employee-companies",
                component: "CompanyTable",
                roles: RoleAccessMap["employee-companies"],
              },
              {
                label: "User Group Administration",
                to: "/user-group-administration",
                component: "WorkspaceGroupsAdminPageTable",
                roles: RoleAccessMap["employee"],
              },
              customerCode !== Customers.AlHakeem && {
                label: "Company Associations",
                to: "/company-associations",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["company-associations"],
              },
            ],
          },
        ],
        [
          {
            label: "Shift Management",
            roles: RoleAccessMap["shift-management"],
            items: [
              {
                label: "Employee Shifts",
                to: "/employee",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["employee-shifts"],
              },
              {
                label: "Shift Definitions",
                to: "/shift-definitions",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["shift-definitions"],
              },
            ],
          },
        ],
        employeeCardV2Flag
          ? [
              {
                label: "Employee ID Card",
                roles: RoleAccessMap["employee-ID-card"],
                items: [
                  {
                    label: "ID Card Management",
                    to: "/id-card-management",
                    component: "IDCardManagementPage",
                    roles: RoleAccessMap["employee-ID-card"],
                  },
                  {
                    label: "ID Card Template Management",
                    to: "/id-card-template-management",
                    component: "IDCardTemplateManagement",
                    roles: RoleAccessMap["employee-ID-card"],
                  },
                ],
              },
            ]
          : [],
      ],
    },

    //bu menu tamamlandı
    {
      label: "Announcement Management",
      className: "main-menu",
      roles: RoleAccessMap["announcement-header"],
      items: [
        [
          {
            label: "Announcements",
            roles: RoleAccessMap["announcement-header2"],
            items: [
              {
                label: "Announcements-General",
                to: "/announcement",
                component: "AnnouncementPage",
                roles: RoleAccessMap["announcement"],
              },
            ],
          },
        ],
        [
          {
            label: "Emergency Alerts",
            roles: RoleAccessMap["emergency-alerts"],
            items: [
              {
                label: "SMS Alerts",
                to: "/sms-alerts",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["sms-alerts"],
              },
              {
                label: "Mobile Alerts",
                to: "/mobile-alerts",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["mobile-alerts"],
              },
            ],
          },
        ],
      ],
    },

    //bu menu tamamlandı
    {
      label: "Analytics & Reports",
      className: "main-menu",
      roles: RoleAccessMap["analytics-reports"],
      items: [
        [
          {
            label: "Technical Services",
            roles: RoleAccessMap["technical-services-reports"],
            items: [
              {
                label: "Maintenance Reports",
                to: "/maintenance-reports",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["maintenance-reports"],
              },
              {
                label: "Failure Reports",
                to: "/failure-analytics",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["failure-analytics"],
              },
              {
                label: "Technical Service Reports",
                to: "/service-performance", //todo add real path
                component: "UnderConstructionPage",
                roles: RoleAccessMap["service-performance"],
              },
            ],
          },
          {
            label: "Support Services",
            roles: RoleAccessMap["support-services"],
            items: [
              {
                label: "Planned Support Reports",
                to: "/support-request-reports",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["support-request-reports"],
              },
              {
                label: "Additional Service Reports",
                to: "/resolution-analytics", //todo add real path
                component: "UnderConstructionPage",
                roles: RoleAccessMap["resolution-analytics"],
              },
              {
                label: "Support Help Desk",
                to: "/customer-satisfaction", //todo add real path
                component: "UnderConstructionPage",
                roles: RoleAccessMap["customer-satisfaction"],
              },
            ],
          },
        ],
        [
          customerCode !== Customers.IFM && {
            label: "Operation Reports",
            roles: RoleAccessMap["operation-reports-header"],
            items: [
              {
                label: "Service Request Reports",
                to: "/service-request-reports",
                component: "ServiceRequestReportsPage",
                roles: RoleAccessMap["service-request-reports"],
              },
              {
                label: "MYM Management Reports",
                to: "/mym-management-reports",
                component: "MymManagementReportsPage",
                roles: RoleAccessMap["mym-management-reports"],
              },
              {
                label: "MYM Activity Reports",
                to: "/mym-activity-reports",
                component: "MymActivityReportsPage",
                roles: RoleAccessMap["mym-activity-reports"],
              },
              // {
              //   label: "Request Type Reports",
              //   to: "/requesttype-data-reports",
              //   component: "RequestTypeReportsPage",
              //   roles: RoleAccessMap["requesttype-data-reports"],
              // },
              {
                label: "Employee – User Reports",
                to: "/employee-user-reports",
                component: "RequestTypeReportsPage",
                roles: RoleAccessMap["employee-user-reports"],
              },
              // {
              //   label: "Process Optimization",
              //   to: "/process-optimization", //todo add real path
              //   component: "UnderConstructionPage",
              //   roles: RoleAccessMap["process-optimization"],
              // },
              {
                label: "Category Protocol Reports",
                to: "/category-protocol-reports",
                component: "CategoryProtocolReportsPage",
                roles: RoleAccessMap["category-protocol-reports"],
              },
              {
                label: "MYM Call Center Reports",
                to: "/mym-call-center-reports",
                component: "MymCallCenterReportsPage",
                roles: RoleAccessMap["mym-call-center-reports"],
              },
              {
                label: "Employee Detail Reports",
                to: "/employee-detail-reports",
                component: "EmployeeDetailReportsPage",
                roles: RoleAccessMap["employee-detail-reports"],
              },
              {
                label: "SLA Monitoring Reports",
                to: "/sla-monitoring-reports",
                component: "SlaMonitoringReportsPage",
                roles: RoleAccessMap["sla-monitoring-reports"],
              },
            ],
          },
          {
            label: "Material & Warehouse",
            roles: RoleAccessMap["material-warehouse"],
            items: [
              {
                label: "Warehouse Reports",
                to: "/warehouse-reports",
                component: "WarehouseReportsPage",
                roles: RoleAccessMap["warehouse-reports"],
              },
              {
                label: "Spare Parts Analytics",
                to: "/spare-parts-analytics", //todo add real path
                component: "SpacePartsAnalyticsPage",
                roles: RoleAccessMap["spare-parts-analytics"],
              },
            ],
          },
        ].filter(Boolean),
        [
          customerCode !== Customers.IFM && {
            label: "Asset Reports",
            roles: RoleAccessMap["asset-reports-header"],
            items: [
              {
                label: "Asset Status Reports",
                to: "/asset-status-reports",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["asset-status-reports"],
              },
              {
                label: "Maintenance Analytics",
                to: "/maintenance-analytics", //todo add real path
                component: "UnderConstructionPage",
                roles: RoleAccessMap["maintenance-analytics"],
              },
            ],
          },
        ].filter(Boolean),
        [
          {
            label: "Space Reports",
            roles: RoleAccessMap["space-reports"],
            items: [
              {
                label: "Space Reports",
                to: "/space-reports",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["space-reports"],
              },
            ],
          },
        ],
      ].filter(Boolean),
    },

    //bu menu tamamlandı
    {
      label: "Facility Management",
      className: "main-menu",
      roles: RoleAccessMap["facility-administrations"],
      items: [
        [
          {
            label: customerCode === Customers.EmlakYonetim ? "Site" : "Workspace",
            roles: RoleAccessMap["workspaces"], //todo add also "sla-management"
            items: [
              {
                label: customerCode === Customers.EmlakYonetim ? "Site Definition" : "Workspace Definition",
                to: "/workspaces",
                component: "WSPage",
                roles: RoleAccessMap["workspaces"],
              },
              {
                label: "SLA Definition",
                to: "/sla",
                component: "SLAPage",
                roles: RoleAccessMap["sla-definition"],
              },
              {
                label: "SLA Calendar",
                to: "/sla-calendar",
                component: "SlaCalendarPage",
                roles: RoleAccessMap["sla-calendar"],
              },
              {
                label: "SLA Penalty Parameters",
                to: "/sla-penalty-parameters",
                component: "SLAPage",
                roles: RoleAccessMap["sla-definition"],
              },
              {
                label: "SLA Recalculate",
                to: "/sla-recalculate",
                component: "SLARecalculateForCompletedTasksPage",
                roles: RoleAccessMap["sla-definition"],
              },
              {
                label: "Change User Group",
                to: "/task-operations",
                component: "TaskOperationPage",
                roles: RoleAccessMap["task-operations"],
              },
            ],
          },
        ],
        [
          {
            label: "Users & Roles",
            roles: RoleAccessMap["user-role-management"],
            items: [
              {
                label: "User Management",
                to: "/user-management",
                component: "UserTable",
                roles: RoleAccessMap["user-management"],
              },
              {
                label: "Role Management",
                to: "/role-management",
                component: "AdminPanelPage",
                roles: RoleAccessMap["role-management"],
              },
            ],
          },
        ],

        [
          {
            label: "Notification Templates",
            roles: RoleAccessMap["notification-templates"],
            items: [
              {
                label: "e-mail",
                to: "/notification-template/email",
                component: "Email",
                roles: RoleAccessMap["notification-template/email"],
              },
              {
                label: "Mobile-Menu",
                to: "/notification-template/mobile",
                component: "MobileNotificationTemplate",
                roles: RoleAccessMap["notification-template/mobile"],
              },
              customerCode !== Customers.AlHakeem && {
                label: "SMS",
                to: "/sms-templates",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["sms-templates"],
              },
            ],
          },
        ],
      ],
    },

    //bu menu tamamlandı
    {
      label: "System Administration",
      className: "main-menu",
      roles: RoleAccessMap["system-administration"],
      items: [
        [
          {
            label: "General Settings",
            roles: RoleAccessMap["general-settings"],
            items: [
              {
                label: "Company Information",
                // to: "/company-information",
                to: "/site-company",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["company-information"],
              },
              {
                label: "Time & Date Settings",
                to: "/time-date-settings",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["time-date-settings"],
              },
              {
                label: "Language Settings",
                to: "/language-settings",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["language-settings"],
              },
            ],
          },
        ],
        [
          {
            label: "System Classifications",
            roles: RoleAccessMap["system-classifications"],
            items: [
              {
                label: customerCode === Customers.EmlakYonetim ? "Site" : "Workspace",
                to: "/work-order-classifications",
                component: "WorkOrderClassificationTree",
                roles: RoleAccessMap["work-order-classifications"],
              },
              {
                label: "User",
                to: "/user-classifications",
                component: "UserClassificationTree",
                roles: RoleAccessMap["user-classifications"],
              },
              {
                label: "Employee-Menu",
                to: "/employee-classifications",
                component: "EmployeeClassificationTree",
                roles: RoleAccessMap["employee-classifications"],
              },
            ],
          },
        ],

        [
          {
            label: "System Integration",
            roles: RoleAccessMap["system-integration"],
            items: [
              {
                label: "Mail Server",
                to: "/mail-server",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["mail-server"],
              },
              {
                label: "SMS Provider",
                to: "/sms-provider",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["sms-provider"],
              },
              {
                label: "BMS",
                to: "/bms-integration",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["bms-integration"],
              },
              {
                label: "IoT",
                to: "/iot-integration",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["iot-integration"],
              },
              {
                label: "3rd Party Applications",
                to: "/3rd-party-integrations",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["3rd-party-integrations"],
              },
            ],
          },
        ],
        [
          {
            label: "System Definitions",
            roles: RoleAccessMap["system-definitions"],
            items: [
              {
                label: "SLA Definitions",
                to: "/sla-definitions",
                component: "slaDefinitionsPage",
                roles: RoleAccessMap["sla-definitions"],
              },
              {
                label: "Space Definitions",
                to: "/space-definitions-analytics",
                component: "UnderConstructionPage",
                roles: RoleAccessMap["space-definitions-analytics"],
              },
              {
                label: "Employee User Definitions",
                to: "/employee-user-definitions",
                component: "RequestTypeReportsPage",
                roles: RoleAccessMap["employee-user-definitions"],
              },
            ],
          },
        ],
      ],
    },
  ].filter(Boolean);

  return {
    menuFile: siteManagementMenu ? (isEndUser && !isAdmin ? menuSiteEndUser : menuEYConfig) : menuConfig,
  };
  // return { menuFile: menuEYConfig  };
};

export { useMenuConfig };
