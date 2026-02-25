import React, { Suspense, ComponentType } from "react";
import { Navigate, useRoutes } from "react-router-dom";
import { useAppSelector } from "./app/hook";
import { useTranslation } from "react-i18next";
import { MenuRole } from "./Enums/User/user.enum";
import { RoleAccessMap } from "./roleConfig";
import { TaskType } from "./Enums/Workorder/workorder.enum";
import { Customers, SourceModule } from "@/Enums/Common/common.enum";
import env from "@env";
import { WorkspaceGroupsAdminPageTable } from "./pages/WorkSpaces/WSGroups/WorkspaceGroupsTable/WorkspaceGroupsAdminPageTable";
import LimeSurveyPage from "./pages/LimeSurvey/LimeSurveyPage";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import SitesHomePage from "./pages/SiteHome/SitesHomePage";
import { SiteHome } from "./pages/SiteHome/components/SiteHome";
import { AnnouncementAndNewsTable } from "./pages/AnnouncementAndNews/components/AnnouncementAndNewsTable";
import AnnouncementAndNewsPage from "./pages/AnnouncementAndNews/AnnouncementAndNewsPage";
import SiteVisitorTrackingPage from "./pages/SiteVisitorTracking/SiteVisitorTrackingPage";
import CompanyPage from "./pages/Company/CompanyPage";
import SlaMonitoringReportsPage from "./pages/Reports/SlaMonitoring Reports/SlaMonitoringReportsPage";
import SlaMonitoring02 from "./pages/Reports/SlaMonitoring Reports/reports/SlaMonitoring02";
import RequestTypeReportsPage from "./pages/Reports/RequestTypeReports/RequestTypeReportsPage";
import CategoryProtocolReportsPage from "./pages/Reports/CategoryProtocolReports/CategoryProtocolReportsPage";
import MymCallCenterReportsPage from "./pages/Reports/MymCallCenterReports/MymCallCenterReportsPage";
import EmployeeDetailReportsPage from "./pages/Reports/EmployeeDetailReports/EmployeeDetailReportsPage";
import path from "path";
import SlaDefinitionReport01 from "./pages/Reports/SlaDefinitionReports/tables/SlaDefinitionReport01";
import SlaDefinitionReportsPage from "./pages/Reports/SlaDefinitionReports/SlaDefinitionReportsPage";

// Loading component for Suspense fallback
const PageLoader = () => (
  <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "50vh",
      fontSize: "16px",
    }}
  >
    Loading...
  </div>
);

// Higher-order component for lazy loading with error boundary
const withLazyLoad = (importFunc: () => Promise<{ default: ComponentType<any> }>) => {
  const LazyComponent = React.lazy(importFunc);

  return React.forwardRef<any, any>((props, ref) => (
    <Suspense fallback={<PageLoader />}>
      <LazyComponent {...props} ref={ref} />
    </Suspense>
  ));
};

// Lazy loaded components - Core Layout
const AppLayout = withLazyLoad(() => import("./layouts/App/App"));
const NotFound = withLazyLoad(() => import("./layouts/App/pages/NotFound"));
const UnauthorizedPage = withLazyLoad(() => import("./layouts/App/pages/unauthorizedPage"));

// Lazy loaded components - Authentication
const LoginPage = withLazyLoad(() => import("./pages/Login/LoginPage"));

// Lazy loaded components - Main Pages
const MainPage = withLazyLoad(() => import("./pages/MainPage/MainPage"));
const Dashboard = withLazyLoad(() => import("./pages/Dashboard/Dashboard"));
const UnderConstructionPage = withLazyLoad(() => import("./pages/UnderConstruction/UnderConstructionPage"));

// Lazy loaded components - Announcement
const AnnouncementPage = withLazyLoad(() => import("./pages/Announcement/AnnouncementPage"));

// Lazy loaded components - Asset Management
const AssetCompPage = withLazyLoad(() => import("./pages/AssetComp/AssetCompPage"));
const FacilityLocationPage = withLazyLoad(() => import("./pages/AssetComp/FacilityLocationPage"));
const AssetLibrary = withLazyLoad(() => import("./pages/AssetLibrary/AssetLibraryPage"));
const AssetLibraryViewPage = withLazyLoad(() => import("./pages/AssetLibrary/components/AssetLibraryViewPage"));

// Lazy loaded components - Analytics
const AnalyticsPage = withLazyLoad(() => import("./pages/Analytics/analyticsPage"));

// Lazy loaded components - Human Resources
const JobApplications = withLazyLoad(() => import("./pages/HumanResources/JobApplications"));
const JobApplicationFlow = withLazyLoad(() => import("./pages/HumanResources/JobApplicationFlow"));
const ReportsPage = withLazyLoad(() => import("./pages/Analytics/pages/reportsPage"));

// Lazy loaded components - CheckList
const CheckListPage = withLazyLoad(() => import("./pages/CheckList/CheckListPage"));

// Lazy loaded components - Classifications
const AssetClassificationTree = withLazyLoad(
  () => import("./pages/Classifications/Asset/AssetClassification/AssetClassificationTree"),
);
const AssetClassificationFileImportCheck = withLazyLoad(
  () => import("./pages/Classifications/Asset/AssetClassificationImport/AssetClassificationFileImportCheck"),
);
const AssetClassificationFileImportWithCode = withLazyLoad(
  () => import("./pages/Classifications/Asset/AssetClassificationImport/AssetClassificationFileImportWithCode"),
);
const AssetClassificationFileImportWithCodeOneLevel = withLazyLoad(
  () => import("./pages/Classifications/Asset/AssetClassificationImport/AssetClassificationFileImportWithCodeOneLevel"),
);
const AssetClassificationFileImportWithoutCode = withLazyLoad(
  () => import("./pages/Classifications/Asset/AssetClassificationImport/AssetClassificationFileImportWithoutCode"),
);
const FacilityClassificationTree = withLazyLoad(
  () => import("./pages/Classifications/Facility/FacilityClassification/FacilityClassificationTree"),
);
const FacilityClassificationFileImportCheck = withLazyLoad(
  () => import("./pages/Classifications/Facility/FacilityClassificationImport/FacilityClassificationFileImportCheck"),
);
const FacilityClassificationFileImportWithCode = withLazyLoad(
  () =>
    import("./pages/Classifications/Facility/FacilityClassificationImport/FacilityClassificationFileImportWithCode"),
);
const FacilityClassificationFileImportWithoutCode = withLazyLoad(
  () =>
    import("./pages/Classifications/Facility/FacilityClassificationImport/FacilityClassificationFileImportWithoutCode"),
);
const FacilityClassificationFileImportWithCodeOneLevel = withLazyLoad(
  () =>
    import(
      "./pages/Classifications/Facility/FacilityClassificationImport/FacilityClassificationFileImportWithCodeOneLevel"
    ),
);
const WorkOrderClassificationTree = withLazyLoad(
  () => import("./pages/Classifications/WorkOrder/WorkOrderClassification/WorkOrderClassificationTree"),
);
const WorkorderClassificationFileImportWithCode = withLazyLoad(
  () =>
    import("./pages/Classifications/WorkOrder/WorkorderClassificationImport/WorkorderClassificationFileImportWithCode"),
);
const WorkorderClassificationFileImportWithoutCode = withLazyLoad(
  () =>
    import(
      "./pages/Classifications/WorkOrder/WorkorderClassificationImport/WorkorderClassificationFileImportWithoutCode"
    ),
);
const WorkorderClassificationFileImportCheck = withLazyLoad(
  () =>
    import("./pages/Classifications/WorkOrder/WorkorderClassificationImport/WorkorderClassificationFileImportCheck"),
);
const EmployeeClassificationTree = withLazyLoad(
  () => import("./pages/Classifications/Employee/EmployeeClassification/EmployeeClassificationTree"),
);
const UserClassificationTree = withLazyLoad(
  () => import("./pages/Classifications/User/UserClassification/UserClassificationTree"),
);

// Lazy loaded components - Component
const ComponentPage = withLazyLoad(() => import("./pages/Component/ComponentPage"));
const ComponentsAssetHistory = withLazyLoad(() => import("./pages/ComponentMaintenanceHistory/ComponentHistory"));

// Lazy loaded components - Contact
const ContactPage = withLazyLoad(() => import("./pages/Contact/ContactPage"));

// Lazy loaded components - Definitions
const AssetDefinitionsPage = withLazyLoad(() => import("./pages/Definitions/AssetDefinitions/AssetDefinitionsPage"));
const MaterialWarehouseDefinitionsPage = withLazyLoad(
  () => import("./pages/Definitions/MaterialWarehouseDefinitions/MaterialWarehouseDefinitionsPage"),
);
const SpaceDefinitionsPage = withLazyLoad(() => import("./pages/Definitions/SpaceDefinitions/SpaceDefinitionsPage"));
const SystemDefinitionsPage = withLazyLoad(() => import("./pages/Definitions/SystemDefinitions/SystemDefinitionsPage"));
const UserDefinitionsPage = withLazyLoad(() => import("./pages/Definitions/UserDefinitions/UserDefinitionsPage"));
const WorkPlaceDefinitionsPage = withLazyLoad(
  () => import("./pages/Definitions/WorkPlaceDefinitions/WorkPlaceDefinitionsPage"),
);

// Lazy loaded components - DMN
const DmnPage = withLazyLoad(() => import("./pages/Dmn/DmnPage"));

// Lazy loaded components - Facility Structure
const SetFacilityStructureLazy = withLazyLoad(() => import("./pages/FacilityStructure/SetFacilityStructureLazy"));
const SetFacilityStructureDetailLazy = withLazyLoad(
  () => import("./pages/FacilityStructure/SetFacilityStructureDetailLazy"),
);
const SetSiteAllFacilityStructure = withLazyLoad(
  () => import("./pages/FacilityStructure/SetSiteAllFacilityStructureLazy"),
);
const FacilityStructureNew = withLazyLoad(() => import("./pages/FacilityStructureNew/FacilityStructureNew"));

// Lazy loaded components - Form Builder
const FormTreePage = withLazyLoad(() => import("./pages/FormBuilder/FormTree/FormTreePage"));
const FormBuilderV2Page = withLazyLoad(() => import("./pages/FormBuilderV2"));
const FormBuilderSection = withLazyLoad(() => import("./pages/FormBuilderV2/FormBuilderSection/FormBuilderSection"));

// Lazy loaded components - Form Generate
const FormGenerateLink = withLazyLoad(() => import("./pages/FormGenerate/FormGenerateLink"));

// Lazy loaded components - Joint Space
const JointSpace = withLazyLoad(() => import("./pages/JointSpace/JointSpace"));

// Lazy loaded components - Languages
const LanguagesPage = withLazyLoad(() => import("./pages/Languages/LanguagesPage"));

// Lazy loaded components - Maintenance
const MaintenancePlanningPage = withLazyLoad(() => import("./pages/MaintenancePlanning/MaintenancePlanningPage"));

const WarehouseReportsPage = withLazyLoad(
  () => import("./pages/Reports/MaterialWarehouse/WarehouseReports/WarehouseReportsPage"),
);
const SpacePartsAnalyticsPage = withLazyLoad(
  () =>
    import(
      "./pages/Reports/MaterialWarehouse/SparePartsAnalyticsReports/SpacePartsAnalyticsReports/SpacePartsAnalyticsPage"
    ),
);

const MaintenancePlanningDetailPage = withLazyLoad(
  () => import("./pages/MaintenancePlanningDetail/MaintenancePlanningDetailPage"),
);
const MaintananceSchedulePage = withLazyLoad(() => import("./pages/Maintenance Schedule/maintenanceSchedulePage"));
const MaintenancePerformancePage = withLazyLoad(
  () => import("./pages/MaintenancePerformance/maintenancePerformancePage"),
);

// Lazy loaded components - Material
const MaterialInfoPage = withLazyLoad(() => import("./pages/MaterialInfo/MaterialInfoPage"));

// Lazy loaded components - Calendar
const CalendarPage = withLazyLoad(() => import("./pages/MyCalendar/CalendarPage"));
const SupportPlanCalendarPage = withLazyLoad(() => import("./pages/SupportCalendar/SupportPlanCalendarPage"));
const TechnicalCalendarPage = withLazyLoad(() => import("./pages/TechnicalCalendar/TechnicalCalendarPage"));

// Lazy loaded components - Resources
const ResourcesPage = withLazyLoad(() => import("./pages/Resources/ResourcesPage"));

// Lazy loaded components - SLA
const SlaCalendarPage = withLazyLoad(() => import("./pages/SLA-Calendar/SlaCalendarPage"));
const SLAPage = withLazyLoad(() => import("./pages/SLA/SLAPage"));
const PenaltyParametersTable = withLazyLoad(() => import("./pages/SLA Penalty Parameters/PenaltyParametersTable"));
const SLARecalculateForCompletedTasksPage = withLazyLoad(
  () => import("./pages/SLARecalculateForCompletedTasks/SLARecalculateForCompletedTasksPage"),
);

const TaskOperationPage = withLazyLoad(() => import("./pages/WorkOrderGraphQL/TaskOperationPage"));

// Lazy loaded components - Spare Parts
const SparePage = withLazyLoad(() => import("./pages/Spares/SparePage"));

// Lazy loaded components - Structure Asset
const StructureAssetTable = withLazyLoad(() => import("./pages/StructureAsset/StructureAssetTable"));

// Lazy loaded components - Support Services
const SupportServicesPage = withLazyLoad(() => import("./pages/SupportServices/SupportServicesPage"));
const SupportPlanningDetailPage = withLazyLoad(() => import("./pages/SupportServicesDetail/SupportPlanningDetailPage"));

// Lazy loaded components - System Component
const SetSystemComponentTable = withLazyLoad(() => import("./pages/SystemComponent/SystemComponentPage"));

// Lazy loaded components - Types
const TypePage = withLazyLoad(() => import("./pages/Types/TypePage"));

// Lazy loaded components - Users
const SetRoleGroup = withLazyLoad(() => import("./pages/Users/RoleGroupAssign/SetRoleGroup"));
const UserTable = withLazyLoad(() => import("./pages/Users/User/components"));
const OnlineUsersPage = withLazyLoad(() => import("./pages/Users/OnlineUsers"));

// Lazy loaded components - Warehouse
const WarehousePage = withLazyLoad(() => import("./pages/Warehouse/WarehousePage"));

// Lazy loaded components - Work Spaces
const FolderProjectPage = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/FolderProject/FolderProjectPage"));
const FolderProjectTree = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/FolderProject/FolderProjectTree"));
const TaskTypeTree = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/TaskType/TaskTypeTree"));
const TaskTypeTemplates = withLazyLoad(
  () => import("./pages/WorkSpaces/WorkOrder/TaskTypeTemplates/TaskTypeTemplates"),
);
const WorkspaceDetailsPage = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/WorkspaceDetailsPage"));
const SiteDetailsPage = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/SiteTechnicalDetailsPage"));
const SiteManagementDetailsPage = withLazyLoad(() => import("./pages/WorkSpaces/WorkOrder/SiteManagementDetailsPage"));

// Lazy loaded components - Zone
const Zone = withLazyLoad(() => import("./pages/Zone/Zone"));

// Lazy loaded components - Work Order
const WorkOrderGraphQLPage = withLazyLoad(() => import("./pages/WorkOrderGraphQL/WorkOrderGraphQLPage"));
const WorkOrderSearchPage = withLazyLoad(() => import("./pages/WorkOrderSearch/WorkOrderSearchPage"));
const WorkOrderSearchHasuraPage = withLazyLoad(() => import("./pages/WorkOrderSearchHasura/WorkOrderSearchHasuraPage"));

// Lazy loaded components - Test
const TestPage = withLazyLoad(() => import("./pages/TestTable/TestPage"));

// Lazy loaded components - Help Desk
const HelpDeskPage = withLazyLoad(() => import("./pages/HelpDesk/HelpDeskPage"));
const TechnicalHelpDeskPage = withLazyLoad(() => import("./pages/TechnicalHelpDesk/TechnicalHelpDeskPage"));
const SupportHelpDeskPage = withLazyLoad(() => import("./pages/SupportHelpDesk/SupportHelpDeskPage"));
const ComplaintListPage = withLazyLoad(() => import("./pages/ComplaintList/ComplaintListPage"));

// Lazy loaded components - Performance
const MyPerformancePage = withLazyLoad(() => import("./pages/MyPerformance/myPerformancePage"));

// Lazy loaded components - Workspace
const WSPage = withLazyLoad(() => import("./pages/WorkSpaces/WS/WSPage"));

// Lazy loaded components - Inventory
const MyInventoryPage = withLazyLoad(() => import("./pages/MyInventory/MyInventoryPage"));

// Lazy loaded components - Space
const SpacePage = withLazyLoad(() => import("./pages/Spaces/SpacePage"));

// Lazy loaded components - Email
const Email = withLazyLoad(() => import("./pages/Email"));

// Lazy loaded components - End User
const EndUserPage = withLazyLoad(() => import("./pages/EndUser/EndUserPage"));

// Lazy loaded components - Floor Plan
const FloorPlan = withLazyLoad(() => import("./pages/FloorPlan/FloorPlan"));

// Lazy loaded components - Employee
const EmployeeTable = withLazyLoad(() => import("./pages/Employee/components/EmployeeTable"));
const CompanyTable = withLazyLoad(() => import("./pages/employee-company/components/CompanyTable"));

// Lazy loaded components - Notification
const NotificationTemplates = withLazyLoad(() => import("./pages/NotificationTemplates/NotificationTemplates"));
const MobileNotificationTemplate = withLazyLoad(
  () => import("./pages/NotificationTemplates/MobileNotificationTemplate/MobileNotificationTemplate"),
);

// Lazy loaded components - Task Tree
const TaskTreePage = withLazyLoad(() => import("./pages/TaskTree/TaskTreePage"));
const TechnicalTaskTreePage = withLazyLoad(() => import("./pages/TechnicalTaskTree/TechnicalTaskTreePage"));

// Lazy loaded components - BMS
const BMSActionsPage = withLazyLoad(() => import("./pages/BMSActions/BMSActions"));

// Lazy loaded components - Admin Panel
const AdminPanelPage = withLazyLoad(() => import("./pages/AdminPanel/AdminPanelPage"));

// Lazy loaded components - Dashboard Pages
const OperationHelpDeskDashboardPage = withLazyLoad(
  () => import("./pages/OperationHelpDeskDashboard/OperationHelpDeskDashboardPage"),
);
const TechnichHelpDeskDashboardPage = withLazyLoad(
  () => import("./pages/TechnichHelpDeskDashboard/TechnichHelpDeskDashboardPage"),
);
const SupportHelpDeskDashboardPage = withLazyLoad(
  () => import("./pages/SupportHelpDeskDashboard/SupportHelpDeskDashboardPage"),
);

// Lazy loaded components - Sites
const SitesPage = withLazyLoad(() => import("./pages/SitesManagement/SitesPage"));
const SitePlan = withLazyLoad(() => import("./pages/SitePlan/SitePlanPage"));
const SiteSmplrPlanList = withLazyLoad(() => import("./pages/SitePlan/components/SiteSmplrPlanList"));

const SitesTechnicalPage = withLazyLoad(() => import("./pages/SitesTechnical/SitesTechnicalPage"));

// Lazy loaded components - Search Pages
const TechnicalHelpDeskSearchPage = withLazyLoad(
  () => import("./pages/TechnicalHelpDeskSearch/TechnicalHelpDeskSearchPage"),
);
const SupportHelpDeskSearchPage = withLazyLoad(() => import("./pages/SupportHelpDeskSearch/SupportHelpDeskSearchPage"));
const MaintenanceTasksSearchPage = withLazyLoad(
  () => import("./pages/MaintenanceTasksSearch/MaintenanceTasksSearchPage"),
);
const HelpDeskSearchPage = withLazyLoad(() => import("./pages/HelpDeskSearch/HelpDeskSearchPage"));
const MaterialRequestTaskSearchPage = withLazyLoad(
  () => import("./pages/MaterialRequestTaskSearch/MaterialRequestTaskSearchPage"),
);
const FaultTaskSearchPage = withLazyLoad(() => import("./pages/FaultTaskSearch/FaultTaskSearchPage"));
const AdditionalSupportTasksSearchPage = withLazyLoad(
  () => import("./pages/AdditionalSupportTaskSearchPage/AdditionalSupportTasksSearchPage"),
);
const PlannedSupportTasksSearchPage = withLazyLoad(
  () => import("./pages/PlannedSupportTasksSearch/PlannedSupportTasksSearchPage"),
);

// Lazy loaded components - Full Text Search
const FullTextSearchDemo = withLazyLoad(() => import("./pages/FullTextSearchDemo/FullTextSearchDemo"));

// Lazy loaded components - Call Center
const CallCenterPage = withLazyLoad(() => import("./pages/CallCenter/CallCenterPage"));

// Lazy loaded components - Independent Section
const IndependentSectionListPage = withLazyLoad(() => import("./pages/IndependentSection/IndependentSectionPage"));
const UnitDetailPage = withLazyLoad(() => import("./pages/IndependentSection/UnitDetailPage"));

// Lazy loaded components - Site Exemption
const SiteExemptionPage = withLazyLoad(() => import("./pages/SiteExemption/SiteExemptionPage"));

// Lazy loaded components - Reports
const MaintenanceReportsPage = withLazyLoad(
  () => import("./pages/Reports/TechnicalServices/MaintenanceReports/MaintenanceReportsPage"),
);
const FailureAnalyticsReportPage = withLazyLoad(
  () => import("./pages/Reports/TechnicalServices/FailureAnalyticsReports/FailureAnalyticsReportPage"),
);
const ServicePerformanceReportsPage = withLazyLoad(
  () => import("./pages/Reports/TechnicalServices/ServicePerformanceReports/ServicePerformanceReportsPage"),
);
const AssetStatusReportsPage = withLazyLoad(
  () => import("./pages/Reports/AssetReports/AssetStatusReports/AssetStatusReports/AssetStatusReportsPage"),
);
const SupportRequestReports = withLazyLoad(
  () => import("./pages/Reports/SupportServices/SupportRequestReports/SupportRequestReports"),
);
const ResolutionAnalytics = withLazyLoad(
  () => import("./pages/Reports/SupportServices/ResolutionAnalytics/ResolutionAnalytics"),
);
const CustomerSatisfaction = withLazyLoad(
  () => import("./pages/Reports/SupportServices/CustomerSatisfaction/CustomerSatisfaction"),
);
const SpaceReportsPage = withLazyLoad(() => import("./pages/Reports/SpaceReports/SpaceReportsPage"));
const MaintenanceAnalyticsReportsPage = withLazyLoad(
  () =>
    import(
      "./pages/Reports/AssetReports/MaintenanceAnalyticsReports/MaintenanceAnalyticsReports/MaintenanceAnalyticsReportsPage"
    ),
);

const RequestDataReportsPage = withLazyLoad(() => import("./pages/Reports/RequestDataReports/RequestDataReportsPage"));

const ServiceReportsPage = withLazyLoad(() => import("./pages/Reports/ServiceReports/ServiceReportsPage"));

const ServiceRequestReportPage = withLazyLoad(() => import("./pages/Reports/ServiceRequestReportPage"));

const MymManagementReportsPage = withLazyLoad(() => import("./pages/Reports/MymManagementReportsPage"));

const MymActivityReportsPage = withLazyLoad(() => import("./pages/Reports/MymActivityReportsPage"));

// Lazy loaded components - Budget
const BudgetTreePage = withLazyLoad(() => import("./pages/Budget/BudgetTreePage"));
const BudgetEquationPage = withLazyLoad(() => import("./pages/Budget/BudgetEquationPage"));
const SiteBudgetsPage = withLazyLoad(() => import("./pages/SiteBudgets/SiteBudgetsPage"));
// Human Resources - Stage Tasks
const StageTasks = withLazyLoad(() => import("./pages/HumanResources/StageTasks"));

// Lazy loaded components - ID Card Builder
const IdCardEditor = withLazyLoad(() => import("./pages/IdCardBuilder/IdCardEditorPage"));
const IDCardTemplateManagement = withLazyLoad(() => import("./id-card-builder/pages/TemplateManagement"));

// Lazy loaded components - Space Sticker Builder
const SpaceStickerEditor = withLazyLoad(() => import("./space-sticker-builder/pages/Editor"));
const BatchPrintStickers = withLazyLoad(() => import("./space-sticker-builder/pages/BatchPrintStickers"));
const TemplateManagement = withLazyLoad(() => import("./space-sticker-builder/pages/TemplateManagement"));

// Lazy loaded components - Component Sticker Builder
const ComponentStickerEditor = withLazyLoad(() => import("./component-sticker-builder/pages/Editor"));
const ComponentBatchPrintStickers = withLazyLoad(() => import("./component-sticker-builder/pages/BatchPrintStickers"));
const ComponentTemplateManagement = withLazyLoad(() => import("./component-sticker-builder/pages/TemplateManagement"));

const SiteNewsDetailPage = withLazyLoad(() => import("./pages/SiteEndUserPages/SiteNewsDetailPage"));
const CompanyDetailPage = withLazyLoad(() => import("./pages/Company/companyDetailPage"));
const AllSurveysPage = withLazyLoad(() => import("./pages/SiteEndUserPages/SiteAllSurveysPage"));

const WarehouseOperationsPage = withLazyLoad(() => import("./pages/WareHouseOperations/WareHouseOperationsPage"));
const WarehouseDetailPage = withLazyLoad(() => import("./pages/WareHouseOperations/WarehouseDetailPage"));
const StockThresholdPage = withLazyLoad(() => import("./pages/WareHouseOperations/StockThresholdPage"));

// Lazy loaded components - ID Card Management
const IDCardManagementPage = withLazyLoad(() => import("./pages/Employee/IDCardManagement/IDCardManagementPage"));
const IDCardPage = withLazyLoad(() => import("./pages/IdCardList/IdCardPage"));

export default function Router() {
  React.useEffect(() => {
    sessionStorage.removeItem("activeUser");
  }, []);
  const siteManagementMenu = useFeatureFlag("site_management_menu");

  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  const auth: any = useAppSelector((state) => state.auth);
  const userRealmRoles = auth?.auth?.realmRoles;
  const userRoles = userRealmRoles ? userRealmRoles.concat(auth.auth.roles) : auth.auth.roles;
  const isSpecialCustomer =
    env.VITE_API_CUSTOMER_CODE === Customers.AlHakeem || env.VITE_API_CUSTOMER_CODE === Customers.DEMO;

  const { t } = useTranslation(["common"]);

  const checkRole = (element: JSX.Element, roles: string[]) => {
    if (userRoles?.some((role: string) => roles.includes(role))) {
      return element;
    } else {
      return <Navigate to="/unauthorized" replace />;
    }
  };

  const routes = [
    { path: "/login", element: <LoginPage /> },
    {
      path: "/",
      element: <AppLayout />,
      children: [
        {
          path: "",
          // element: checkRole(<Dashboard />,
          element: checkRole(<MainPage />, RoleAccessMap["/"]),
        },

        {
          path: "under-construction",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["under-construction"]),
        },
        {
          path: "company-information",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["company-information"]),
        },
        {
          path: "time-date-settings",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["time-date-settings"]),
        },

        {
          path: "language-settings",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["language-settings"]),
        },

        {
          path: "work-order-classifications",
          element: checkRole(<WorkOrderClassificationTree />, RoleAccessMap["work-order-classifications"]),
        },

        {
          path: "work-order-classifications",
          children: [
            {
              path: "fileimportwithcode",
              element: checkRole(
                <WorkorderClassificationFileImportWithCode />,
                RoleAccessMap["work-order-classifications/fileimportwithcode"],
              ),
            },
            {
              path: "fileimportwithoutcode",
              element: checkRole(
                <WorkorderClassificationFileImportWithoutCode />,
                RoleAccessMap["work-order-classifications/fileimportwithoutcode"],
              ),
            },
            {
              path: "fileimportcheck",
              element: checkRole(
                <WorkorderClassificationFileImportCheck />,
                RoleAccessMap["work-order-classifications/fileimportcheck"],
              ),
            },
          ],
        },
        {
          path: "user-classifications",
          element: checkRole(<UserClassificationTree />, RoleAccessMap["user-classifications"]),
        },

        {
          path: "employee-classifications",
          element: checkRole(<EmployeeClassificationTree />, RoleAccessMap["employee-classifications"]),
        },

        {
          path: "mail-server",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["mail-server"]),
        },
        {
          path: "sms-provider",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["sms-provider"]),
        },
        {
          path: "company-information",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["company-information"]),
        },
        {
          path: "bms-integration",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["bms-integration"]),
        },
        {
          path: "iot-integration",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["iot-integration"]),
        },
        {
          path: "3rd-party-integrations",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["3rd-party-integrations"]),
        },
        {
          path: "sla-definitions",
          element: checkRole(<SlaDefinitionReportsPage />, RoleAccessMap["sla-definitions"]),
        },
        {
          path: "sites",
          element: checkRole(<SitesPage />, RoleAccessMap["workspaces"]),
        },
        {
          path: "sites/:id",
          element: checkRole(<SiteManagementDetailsPage />, RoleAccessMap["workspaces/:id"]),
        },
        {
          path: "sites-technical",
          element: checkRole(<SitesTechnicalPage />, RoleAccessMap["workspaces"]),
        },
        {
          path: "sites-technical/:id",
          element: checkRole(<SiteDetailsPage />, RoleAccessMap["workspaces/:id"]),
        },
        {
          path: "independent-section",
          element: checkRole(<SitesTechnicalPage />, RoleAccessMap["workspaces"]),
        },
        {
          path: "independent-sections/:id",
          element: checkRole(<UnitDetailPage />, RoleAccessMap["workspaces"]),
        },
        {
          path: "site-plan",
          element: checkRole(<SitePlan />, RoleAccessMap["workspaces"]),
        },
        {
          path: "site-plans-list",
          element: checkRole(<SiteSmplrPlanList />, RoleAccessMap["workspaces"]),
        },
        {
          path: "workspaces",
          element: checkRole(<WSPage />, RoleAccessMap["workspaces"]),
        },
        {
          path: "workspaces/:id",
          element: checkRole(<WorkspaceDetailsPage />, RoleAccessMap["workspaces/:id"]),
        },
        {
          path: "user-management",
          element: checkRole(<UserTable />, RoleAccessMap["user-management"]),
        },
        {
          path: "online-users",
          element: checkRole(<OnlineUsersPage />, RoleAccessMap["user-management"]),
        },
        {
          path: "role-management",
          element: checkRole(<AdminPanelPage />, RoleAccessMap["role-management"]),
        },
        {
          path: "sla",
          element: checkRole(<SLAPage />, RoleAccessMap["sla-definition"]),
        },
        {
          path: "sla-calendar",
          element: checkRole(<SlaCalendarPage />, RoleAccessMap["sla-calendar"]),
        },
        {
          path: "sla-penalty-parameters",
          element: checkRole(<PenaltyParametersTable />, RoleAccessMap["sla-definition"]),
        },
        {
          path: "sla-recalculate",
          element: checkRole(<SLARecalculateForCompletedTasksPage />, RoleAccessMap["sla-definition"]),
        },

        {
          path: "task-operations",
          element: checkRole(<TaskOperationPage />, RoleAccessMap["task-operations"]),
        },

        {
          path: "/notification-template/email",
          element: checkRole(<Email />, RoleAccessMap["notification-template/email"]),
        },
        {
          path: "/notification-template/mobile",
          element: checkRole(<MobileNotificationTemplate />, RoleAccessMap["notification-template/mobile"]),
        },
        {
          path: "sms-templates",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["sms-templates"]),
        },

        {
          path: "technical-services-reports",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["technical-services-reports"]),
        },
        {
          path: "maintenance-reports",
          // element: checkRole(<MaintenanceReportsPage />, RoleAccessMap["maintenance-reports"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["maintenance-reports"]),
        },
        {
          path: "failure-analytics",
          // element: checkRole(<FailureAnalyticsReportPage />, RoleAccessMap["failure-analytics"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["failure-analytics"]),
        },
        {
          path: "service-performance",
          // element: checkRole(<ServicePerformanceReportsPage />, RoleAccessMap["service-performance"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["service-performance"]),
        },
        {
          path: "support-request-reports",
          // element: checkRole(<SupportRequestReports />, RoleAccessMap["support-request-reports"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["support-request-reports"]),
        },
        {
          path: "resolution-analytics",
          // element: checkRole(<ResolutionAnalytics />, RoleAccessMap["resolution-analytics"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["resolution-analytics"]),
        },
        {
          path: "customer-satisfaction",
          // element: checkRole(<CustomerSatisfaction />, RoleAccessMap["customer-satisfaction"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["customer-satisfaction"]),
        },
        {
          path: "workflow-reports",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["workflow-reports"]),
        },
        {
          path: "service-reports",
          // element: checkRole(<ServiceReportsPage />, RoleAccessMap["workflow-reports"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["workflow-reports"]),
        },
        {
          path: "sla-definitions",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["sla-definitions"]),
        },
        {
          path: "space-definitions-analytics",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["space-definitions-analytics"]),
        },
        {
          path: "employee-user-definitions",
          element: checkRole(<RequestTypeReportsPage />, RoleAccessMap["employee-user-definitions"]),
        },
        {
          path: "sla-monitoring-reports",
          element: checkRole(<SlaMonitoringReportsPage />, RoleAccessMap["sla-monitoring-reports"]),
        },
        {
          path: "process-optimization",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["process-optimization"]),
        },
        {
          path: "category-protocol-reports",
          element: checkRole(<CategoryProtocolReportsPage />, RoleAccessMap["category-protocol-reports"]),
        },
        {
          path: "mym-call-center-reports",
          element: checkRole(<MymCallCenterReportsPage />, RoleAccessMap["mym-call-center-reports"]),
        },
        {
          path: "employee-detail-reports",
          element: checkRole(<EmployeeDetailReportsPage />, RoleAccessMap["employee-detail-reports"]),
        },
        {
          path: "inventory-reports",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["inventory-reports"]),
        },
        {
          path: "consumption-analytics",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["consumption-analytics"]),
        },
        {
          path: "replenishment-analytics",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["replenishment-analytics"]),
        },
        {
          path: "attendance-reports",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["attendance-reports"]),
        },
        {
          path: "performance-analytics",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["performance-analytics"]),
        },
        {
          path: "training-insights",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["training-insights"]),
        },
        {
          path: "asset-status-reports",
          // element: checkRole(<AssetStatusReportsPage />, RoleAccessMap["asset-status-reports"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["asset-status-reports"]),
        },
        {
          path: "maintenance-analytics",
          // element: checkRole(<MaintenanceAnalyticsReportsPage />, RoleAccessMap["maintenance-analytics"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["maintenance-analytics"]),
        },
        {
          path: "asset-performance",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["asset-performance"]),
        },
        {
          path: "space-reports",
          element: checkRole(<SpaceReportsPage />, RoleAccessMap["space-reports"]),
        },
        {
          path: "warehouse-reports",
          // element: checkRole(<WarehouseReportsPage />, RoleAccessMap["warehouse"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["warehouse-reports"]),
        },
        {
          path: "help-desk-reports",
          element: checkRole(<RequestDataReportsPage />, RoleAccessMap["help-desk-reports"]),
        },
        {
          path: "service-request-reports",
          element: checkRole(<ServiceRequestReportPage />, RoleAccessMap["service-request-reports"]),
        },
        {
          path: "mym-management-reports",
          element: checkRole(<MymManagementReportsPage />, RoleAccessMap["mym-management-reports"]),
        },
        {
          path: "mym-activity-reports",
          element: checkRole(<MymActivityReportsPage />, RoleAccessMap["mym-activity-reports"]),
        },
        // {
        //   path: "requesttype-data-reports",
        //   element: checkRole(<RequestTypeReportsPage />, RoleAccessMap["warehouse"]),
        // },
        {
          path: "/employee-user-reports",
          element: checkRole(<RequestTypeReportsPage />, RoleAccessMap["employee-user-reports"]),
        },
        {
          path: "spare-parts-analytics",
          // element: checkRole(<SpacePartsAnalyticsPage />, RoleAccessMap["warehouse"]),
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["warehouse"]),
        },
        {
          path: "space-occupancy-reports",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["space-occupancy-reports"]),
        },
        {
          path: "space-utilization-analytics",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["space-utilization-analytics"]),
        },
        {
          path: "space-planning-insights",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["space-planning-insights"]),
        },
        {
          path: "announcement",
          element: checkRole(<AnnouncementPage />, RoleAccessMap["announcement"]),
        },
        {
          path: "sms-alerts",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["sms-alerts"]),
        },
        {
          path: "mobile-alerts",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["mobile-alerts"]),
        },
        {
          path: "emergency-alerts",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["emergency-alerts"]),
        },

        {
          path: "employee",
          element: checkRole(<EmployeeTable />, RoleAccessMap["employee"]),
        },
        {
          path: "employee-companies",
          element: checkRole(<CompanyTable />, RoleAccessMap["employee-companies"]),
        },
        {
          path: "id-card-editor",
          element: checkRole(<IdCardEditor />, RoleAccessMap["employee-ID-card"]),
        },
        {
          path: "id-card-management",
          element: checkRole(<IDCardPage />, RoleAccessMap["employee-ID-card"]),
        },
        {
          path: "id-card-template-management",
          element: checkRole(<IDCardTemplateManagement />, RoleAccessMap["employee-ID-card"]),
        },
        {
          path: "space-sticker-builder",
          element: checkRole(<SpaceStickerEditor />, RoleAccessMap["space-sticker-builder"]),
        },
        {
          path: "batch-print-stickers",
          element: checkRole(<BatchPrintStickers />, RoleAccessMap["space-sticker-builder"]),
        },
        {
          path: "template-management",
          element: checkRole(<TemplateManagement />, RoleAccessMap["space-sticker-builder"]),
        },
        {
          path: "component-sticker-builder",
          element: checkRole(<ComponentStickerEditor />, RoleAccessMap["component-sticker-builder"]),
        },
        {
          path: "component-batch-print-stickers",
          element: checkRole(<ComponentBatchPrintStickers />, RoleAccessMap["component-sticker-builder"]),
        },
        {
          path: "component-template-management",
          element: checkRole(<ComponentTemplateManagement />, RoleAccessMap["component-sticker-builder"]),
        },

        {
          path: "company-associations",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["company-associations"]),
        },
        {
          path: "user-group-administration",
          element: checkRole(<WorkspaceGroupsAdminPageTable />, RoleAccessMap["employee"]),
        },

        {
          path: "shift-definitions",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["shift-definitions"]),
        },
        {
          path: "ID-card-printing",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["ID-card-printing"]),
        },
        {
          path: "card-operation",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["card-operation"]),
        },

        {
          path: "architecture",
          element: checkRole(<SetFacilityStructureLazy />, RoleAccessMap["architecture"]),
        },
        {
          path: "architecture/:id",
          element: checkRole(<SetFacilityStructureDetailLazy />, RoleAccessMap["architecture"]),
        },
        {
          path: "architectureSite",
          element: checkRole(<SetSiteAllFacilityStructure />, RoleAccessMap["architecture"]),
        },
        { path: "/fullTextSearchDemo", element: <FullTextSearchDemo /> },

        {
          path: "space-list",
          element: checkRole(<FacilityStructureNew />, RoleAccessMap["space-list"]),
        },

        {
          path: "merge-space",
          element: checkRole(<JointSpace />, RoleAccessMap["merge-space"]),
        },

        {
          path: "split-spaces",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["split-spaces"]),
        },

        {
          path: "zone",
          element: checkRole(<Zone />, RoleAccessMap["zone"]),
        },
        {
          path: "space-classifications",
          element: checkRole(<FacilityClassificationTree />, RoleAccessMap["space-classifications"]),
        },
        {
          path: "space-classifications",
          children: [
            {
              path: "fileimportwithcode",
              element: checkRole(
                <FacilityClassificationFileImportWithCode />,
                RoleAccessMap["space-classifications/fileimportwithcode"],
              ),
            },
            {
              path: "fileimportwithcodeonelevel",
              element: checkRole(
                <FacilityClassificationFileImportWithCodeOneLevel />,
                RoleAccessMap["space-classifications/fileimportwithcodeonelevel"],
              ),
            },
            {
              path: "fileimportwithoutcode",
              element: checkRole(
                <FacilityClassificationFileImportWithoutCode />,
                RoleAccessMap["space-classifications/fileimportwithoutcode"],
              ),
            },
            {
              path: "fileimportcheck",
              element: checkRole(
                <FacilityClassificationFileImportCheck />,
                RoleAccessMap["space-classifications/fileimportcheck"],
              ),
            },
          ],
        },

        {
          path: "asset-definitions",
          element: checkRole(<AssetDefinitionsPage />, RoleAccessMap["asset-definitions"]),
        },

        {
          path: "asset-components",
          element: checkRole(<ComponentPage />, RoleAccessMap["asset-components"]),
        },

        {
          path: "asset-system",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["asset-system"]),
        },

        {
          path: "asset-location",
          element: checkRole(<BMSActionsPage />, RoleAccessMap["asset-location"]),
        },
        {
          path: "bms-alarm-actions",
          element: checkRole(<BMSActionsPage />, RoleAccessMap["bms-alarm-actions"]),
        },

        {
          path: "asset-library",
          element: checkRole(<AssetLibrary />, RoleAccessMap["asset-library"]),
        },
        {
          path: "asset-performance",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["asset-performance"]),
        },

        {
          path: "task-list/:taskType",
          element: checkRole(<WorkOrderGraphQLPage />, RoleAccessMap["task-list/:taskType"]),
        },

        {
          path: "spares",
          element: checkRole(<SparePage />, RoleAccessMap["spare-part-management"]),
        },

        {
          path: "consumables",
          element: checkRole(<ResourcesPage />, RoleAccessMap["consumables"]),
        },

        {
          path: "warehouse",
          element: checkRole(<WarehousePage />, RoleAccessMap["warehouse"]),
        },

        {
          path: "warehouse/:id",
          element: checkRole(<MaterialInfoPage />, RoleAccessMap["warehouse/:id"]),
        },

        {
          path: "help-desk-dashboard/operation",
          element: checkRole(<OperationHelpDeskDashboardPage />, RoleAccessMap["help-desk-dashboard/operation"]),
        },

        {
          path: "operation-call-center",
          element: checkRole(<CallCenterPage />, RoleAccessMap["operation-call-center"]),
        },

        {
          path: "help-desk",
          element: checkRole(<HelpDeskPage />, RoleAccessMap["help-desk"]),
        },
        {
          path: "operation-search",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["operation-search"]),
        },
        {
          path: "backoffice-sla-tracking",
          element: checkRole(<SlaMonitoring02 />, RoleAccessMap["backoffice-sla-tracking"]),
        },
        {
          path: "backoffice-service-performance",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["backoffice-service-performance"]),
        },
        {
          path: "backoffice-survey",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["backoffice-survey"]),
        },

        {
          path: "help-desk-dashboard/technic",
          element: checkRole(<TechnichHelpDeskDashboardPage />, RoleAccessMap["help-desk-dashboard/technic"]),
        },
        {
          path: "help-desk-dashboard/support",
          element: checkRole(<SupportHelpDeskDashboardPage />, RoleAccessMap["help-desk-dashboard/support"]),
        },

        {
          path: "/support-work-list",
          element: checkRole(<SupportHelpDeskPage />, RoleAccessMap["support-work-list"]),
        },
        // {
        //   path: "workorder-search/:taskType/:sourceModule?",
        //   element: checkRole(<WorkOrderSearchHasuraPage sourceModule={SourceModule.TechnicalHelpDesk} taskType={TaskType.Issue} />,
        //     RoleAccessMap["workorder-search/:taskType/:sourceModule"])
        // },
        {
          path: "workorder-search/:taskType/:sourceModule?",
          element: checkRole(<WorkOrderSearchPage />, RoleAccessMap["workorder-search/:taskType/:sourceModule"]),
        },
        {
          path: "technical-help-desk-search",
          element: checkRole(<TechnicalHelpDeskSearchPage />, RoleAccessMap["technical-help-desk-search"]),
        },

        {
          path: "fault-task-search",
          element: checkRole(<FaultTaskSearchPage />, RoleAccessMap["fault-tasks-search"]),
        },

        {
          path: "maintenance-tasks-search",
          element: checkRole(<MaintenanceTasksSearchPage />, RoleAccessMap["maintenance-tasks-search"]),
        },

        {
          path: "support-help-desk-search",
          element: checkRole(<SupportHelpDeskSearchPage />, RoleAccessMap["support-help-desk-search"]),
        },

        {
          path: "additional-support-task-search",
          element: checkRole(<AdditionalSupportTasksSearchPage />, RoleAccessMap["additional-support-task-search"]),
        },

        {
          path: "planned-support-task-search",
          element: checkRole(<PlannedSupportTasksSearchPage />, RoleAccessMap["planned-support-task-search"]),
        },

        {
          path: "help-desk-search",
          element: checkRole(<HelpDeskSearchPage />, RoleAccessMap["help-desk-search"]),
        },

        {
          path: "material-request-task-search",
          element: checkRole(<MaterialRequestTaskSearchPage />, RoleAccessMap["material-request-task-search"]),
        },

        {
          path: "task-tree/Support",
          element: checkRole(<TaskTreePage />, RoleAccessMap["task-tree/Support"]),
        },

        {
          path: "support-schedule",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["support-schedule"]),
        },

        {
          path: "support-plan",
          element: checkRole(<SupportServicesPage />, RoleAccessMap["support-plan"]),
        },

        {
          path: "support-plan/:id",
          element: checkRole(<SupportPlanningDetailPage />, RoleAccessMap["support-plan/:id"]),
        },

        {
          path: "checklist/:type",
          element: checkRole(<CheckListPage />, RoleAccessMap["checklist/:type"]),
        },

        {
          path: "/technical-work-list",
          element: checkRole(<TechnicalHelpDeskPage />, RoleAccessMap["technical-work-list"]),
        },

        {
          path: "task-tree/Technical",
          element: checkRole(<TechnicalTaskTreePage />, RoleAccessMap["task-tree/Technical"]),
        },
        {
          path: "maintenance-schedule",
          element: checkRole(<MaintananceSchedulePage />, RoleAccessMap["maintenance-schedule"]),
        },

        {
          path: "maintenance-planning",
          element: checkRole(<MaintenancePlanningPage />, RoleAccessMap["maintenance-planning"]),
        },

        {
          path: "maintenance-planning/:id",
          element: checkRole(<MaintenancePlanningDetailPage />, RoleAccessMap["maintenance-planning/:id"]),
        },

        {
          path: "maintenance-performance",
          element: checkRole(<MaintenancePerformancePage />, RoleAccessMap["maintenance-performance"]),
        },

        //buradan sonra gerı kalanlar alnıyor

        {
          path: "/end-user",
          element: checkRole(<EndUserPage />, RoleAccessMap["end-user"]),
        },

        {
          path: "my-performance",
          element: checkRole(<MyPerformancePage />, RoleAccessMap["my-performance"]),
        },

        {
          path: "myInventory",
          element: checkRole(<MyInventoryPage />, RoleAccessMap["myInventory"]),
        },

        {
          path: "/help-desk",
          element: checkRole(<HelpDeskPage />, RoleAccessMap["help-desk"]),
        },

        {
          path: "/complaint-list",
          element: checkRole(<ComplaintListPage />, RoleAccessMap["help-desk"]),
        },

        {
          path: "component-history",
          element: checkRole(<ComponentsAssetHistory />, RoleAccessMap["component-history"]),
        },

        {
          path: "asset-types",
          element: checkRole(<TypePage />, RoleAccessMap["asset-types"]),
        },

        {
          path: "system-component",
          element: checkRole(<SetSystemComponentTable />, RoleAccessMap["system-component"]),
        },

        {
          path: "asset-classifications",
          element: checkRole(<AssetClassificationTree />, RoleAccessMap["asset-classifications"]),
        },

        {
          path: "asset-Comp-Table",
          element: checkRole(<AssetCompPage />, RoleAccessMap["asset-Comp-Table"]),
        },

        {
          path: "facility-Comp-Table",
          element: checkRole(<FacilityLocationPage />, RoleAccessMap["facility-Comp-Table"]),
        },

        {
          path: "asset-library-view",
          element: checkRole(<AssetLibraryViewPage />, RoleAccessMap["asset-library-view"]),
        },

        {
          path: "asset-tag",
          element: checkRole(<UnderConstructionPage />, RoleAccessMap["asset-tag"]),
        },

        {
          path: "analytics",
          element: checkRole(<AnalyticsPage />, RoleAccessMap["analytics"]),
        },

        {
          path: "calendar/Technical",
          element: checkRole(<TechnicalCalendarPage />, RoleAccessMap["calendar/Technical"]),
        },

        {
          path: "calendar/Support",
          element: checkRole(<SupportPlanCalendarPage />, RoleAccessMap["calendar/Support"]),
        },

        {
          path: "form-builder",
          element: checkRole(<FormBuilderV2Page />, RoleAccessMap["form-builder"]),
          children: [
            { path: "create", element: <FormBuilderSection /> },
            { path: ":id", element: <FormBuilderSection /> },
          ],
        },
        {
          path: "system-settings",
          element: <SystemDefinitionsPage />,
        },

        {
          path: "tasktypes",
          element: checkRole(<TaskTypeTree />, RoleAccessMap["tasktypes"]),
        },

        {
          path: "decision-model-notations",
          element: checkRole(<DmnPage />, RoleAccessMap["decision-model-notations"]),
        },

        {
          path: "user",
          element: checkRole(<UserDefinitionsPage />, RoleAccessMap["user"]),
        },

        {
          path: "assign-role-to-group",
          element: checkRole(<SetRoleGroup />, RoleAccessMap["assign-role-to-group"]),
        },

        {
          path: "space-definitions",
          element: checkRole(<SpaceDefinitionsPage />, RoleAccessMap["space-definitions"]),
        },

        {
          path: "operations-center",
          element: checkRole(<FloorPlan />, RoleAccessMap["operations-center"]),
        },
        {
          path: "spaces",
          element: checkRole(<SpacePage />, RoleAccessMap["spaces"]),
        },

        {
          path: "contact-list",
          element: checkRole(<ContactPage />, RoleAccessMap["contact-list"]),
        },

        {
          path: "asset-classifications",
          children: [
            {
              path: "fileimportwithcode",
              element: checkRole(
                <AssetClassificationFileImportWithCode />,
                RoleAccessMap["asset-classifications/fileimportwithcode"],
              ),
            },
            {
              path: "fileimportwithcodeonelevel",
              element: checkRole(
                <AssetClassificationFileImportWithCodeOneLevel />,
                RoleAccessMap["asset-classifications/fileimportwithcodeonelevel"],
              ),
            },
            {
              path: "fileimportwithoutcode",
              element: checkRole(
                <AssetClassificationFileImportWithoutCode />,
                RoleAccessMap["asset-classifications/fileimportwithoutcode"],
              ),
            },
            {
              path: "fileimportcheck",
              element: checkRole(
                <AssetClassificationFileImportCheck />,
                RoleAccessMap["asset-classifications/fileimportcheck"],
              ),
            },
          ],
        },

        {
          path: "support-services/:id",
          element: checkRole(<SupportPlanningDetailPage />, RoleAccessMap["support-services/:id"]),
        },

        {
          path: "work-place",
          element: checkRole(<WorkPlaceDefinitionsPage />, RoleAccessMap["work-place"]),
        },

        {
          path: "folderproject/:id",
          element: checkRole(<FolderProjectPage />, RoleAccessMap["folderproject/:id"]),
        },

        { path: "reports-page", element: <ReportsPage /> },
        { path: "employee", element: <UnderConstructionPage /> },
        { path: "job-applications", element: <JobApplications /> },
        { path: "job-application-flow", element: <JobApplicationFlow /> },
        { path: "stage-tasks", element: <StageTasks /> },
        { path: "shift", element: <UnderConstructionPage /> },
        { path: "time-attendance", element: <UnderConstructionPage /> },
        { path: "resource-definitions", element: <UnderConstructionPage /> },
        { path: "service-request", element: <UnderConstructionPage /> },
        { path: "service-monitoring", element: <UnderConstructionPage /> },
        { path: "help-desk-definitions", element: <UnderConstructionPage /> },
        { path: "quality-assurance", element: <UnderConstructionPage /> },
        { path: "ohs", element: <UnderConstructionPage /> },
        { path: "workflow-reports", element: <UnderConstructionPage /> },
        { path: "management-reports", element: <UnderConstructionPage /> },
        { path: "folderproject", element: <Navigate to="/workspaces" replace /> },
        { path: "task-types", element: <TaskTypeTemplates /> },
        { path: "language-file", element: <LanguagesPage /> },
        { path: "myCalendar", element: <CalendarPage /> },
        { path: "structure-asset", element: <StructureAssetTable /> },
        { path: "formtree", element: <FormTreePage /> },
        { path: "formActionTest", element: <FormGenerateLink formId="2" formCode="4534543" /> },
        { path: "testtable", element: <TestPage /> },
        { path: "/notification-template", element: <NotificationTemplates /> },
        { path: "/unauthorized", element: <UnauthorizedPage /> },

        // emlak yönetim
        { path: "site-dwelling-unit", element: <UnderConstructionPage /> },
        { path: "site-financal-affairs", element: <UnderConstructionPage /> },
        { path: "site-search", element: <UnderConstructionPage /> },
        { path: "site-management", element: <UnderConstructionPage /> },
        { path: "site-employee", element: <UnderConstructionPage /> },
        { path: "site-shift", element: <UnderConstructionPage /> },
        { path: "site-time-attendance", element: <UnderConstructionPage /> },
        { path: "site-payment-requests", element: <UnderConstructionPage /> },
        { path: "site-site-list", element: <UnderConstructionPage /> },
        { path: "site-company-information", element: <UnderConstructionPage /> },
        { path: "site-time-date-settings", element: <UnderConstructionPage /> },
        { path: "site-languages-settings", element: <UnderConstructionPage /> },
        { path: "site-workflow", element: <UnderConstructionPage /> },
        { path: "site-users", element: <UnderConstructionPage /> },
        { path: "site-employee", element: <UnderConstructionPage /> },
        { path: "site-email", element: <UnderConstructionPage /> },
        { path: "site-sms", element: <UnderConstructionPage /> },
        { path: "site-bms", element: <UnderConstructionPage /> },
        { path: "site-IoT", element: <UnderConstructionPage /> },
        { path: "site-accruals", element: <UnderConstructionPage /> },
        { path: "site-exemption", element: <SiteExemptionPage /> },
        { path: "budget-reports", element: <UnderConstructionPage /> },
        { path: "budget-trees", element: <BudgetTreePage /> },
        { path: "site-dues-tracking-lists", element: <UnderConstructionPage /> },
        { path: "site-exemption-definitions", element: <UnderConstructionPage /> },
        { path: "site-payment-matching", element: <UnderConstructionPage /> },
        { path: "site-enforcement-proceedings", element: <UnderConstructionPage /> },
        { path: "site-purchasing-search", element: <UnderConstructionPage /> },
        { path: "site-supplier", element: <UnderConstructionPage /> },
        { path: "site-contract", element: <UnderConstructionPage /> },
        { path: "site-todo-list", element: <UnderConstructionPage /> },
        { path: "site-todo-list-search", element: <UnderConstructionPage /> },
        { path: "site-employee-search", element: <UnderConstructionPage /> },
        { path: "site-purchasing-request-backlog", element: <UnderConstructionPage /> },
        { path: "site-sms-template", element: <UnderConstructionPage /> },
        { path: "site-mobile-template", element: <UnderConstructionPage /> },
        { path: "site-email-template", element: <UnderConstructionPage /> },
        { path: "site-email-account", element: <UnderConstructionPage /> },
        { path: "site-sms-account", element: <UnderConstructionPage /> },
        { path: "independent-sections", element: <IndependentSectionListPage /> },
        { path: "site-communication", element: <UnderConstructionPage /> },
        { path: "site-digital-twin", element: <UnderConstructionPage /> },
        { path: "site-budgets", element: <SiteBudgetsPage /> },
        { path: "budget-equations", element: <BudgetEquationPage /> },
        { path: "lime-survey", element: <LimeSurveyPage /> },
        { path: "announcements-and-news", element: <AnnouncementAndNewsPage /> },
        {
          path: "/news/:newsId",
          element: <SiteNewsDetailPage />,
        },
        {
          path: "site-company",
          element: <CompanyPage />,
        },
        { path: "site-company/detail/:uid", element: <CompanyDetailPage /> },
        {
          path: "/site/:siteName/:siteUid",
          element: <SiteHome />,
        },
        { path: "visitor-tracking", element: <SiteVisitorTrackingPage /> },
        {
          path: "all-surveys",
          element: <AllSurveysPage />,
        },
        {
          path: "warehouse-operations",
          element: <WarehouseOperationsPage />,
        },
        {
          path: "warehouse-operations/:uid",
          element: <WarehouseDetailPage />,
        },
        {
          path: "stock-threshold",
          element: <StockThresholdPage />,
        },
      ],
    },

    {
      path: "/workspacetree",
      element: <AppLayout />,
      children: [{ path: ":id", element: <FolderProjectTree /> }],
    },

    { path: "/emailTemplate", element: <Email /> },
    { path: "/404", element: <NotFound /> },
    { path: "*", element: <Navigate to="/404" replace /> },
  ];

  // End User Role redirect to End User Page

  if (userRoles?.includes(MenuRole.EndUser) && !userRoles?.includes(MenuRole.Admin, MenuRole.SystemAdmin)) {
    if (siteManagementMenu) {
      if (routes[1] && routes[1].children) {
        routes[1].children[0].element = <SitesHomePage />;
      }
    } else if (routes[1] && routes[1].children) {
      routes[1].children[0].element = <EndUserPage />;
    }
  }

  return useRoutes(routes);
}
