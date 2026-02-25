import React, { useState } from 'react';
import { TabView, TabPanel } from 'primereact/tabview';
import { Button } from 'primereact/button';
import { useTranslation } from 'react-i18next';

interface Report {
  id: string | number;
  name: string;
  code: string;
  description?: string;
}

interface TabItem {
  id: string;
  title: string;
  isClosable: boolean;
}

interface ReportComponent {
  id: string | number;
  component: React.ComponentType;
}

interface TabSystemComponentProps {
  title: string;
  reports: Report[];
  reportComponents: ReportComponent[];
  onNavigate?: (report: Report) => void;
}

const TabSystemComponent: React.FC<TabSystemComponentProps> = ({ title, reports, reportComponents, onNavigate }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tabs, setTabs] = useState<TabItem[]>([
    {
      id: "list",
      title: title,
      isClosable: false,
    },
  ]);

  const [reportData, setReportData] = useState<{ [key: string]: Report }>({});

  const handleNavigateToReport = (report: Report) => {
    const tabId = `report-${report.id}`;
    const existingTabIndex = tabs.findIndex((tab) => tab.id === tabId);

    if (existingTabIndex !== -1) {
      setActiveIndex(existingTabIndex);
    } else {
      const newTab: TabItem = {
        id: tabId,
        title: report.name,
        isClosable: true,
      };

      setReportData((prev) => ({
        ...prev,
        [tabId]: report,
      }));

      const newTabs = [...tabs, newTab];
      setTabs(newTabs);
      setActiveIndex(newTabs.length - 1);
    }
  };

  const handleTabClose = (tabId: string) => {
    if (tabId === "list") return;

    const tabIndex = tabs.findIndex((tab) => tab.id === tabId);
    if (tabIndex === -1) return;

    const newTabs = tabs.filter((tab) => tab.id !== tabId);
    setTabs(newTabs);

    if (activeIndex >= newTabs.length) {
      setActiveIndex(newTabs.length - 1);
    } else if (activeIndex > tabIndex) {
      setActiveIndex(activeIndex - 1);
    }
  };

  const generateTabContent = (tab: TabItem) => {
    if (tab.id === "list") {
      return (
        <div style={{ padding: "0", margin: "0" }}>
          <ReportListComponent reports={reports} onNavigate={handleNavigateToReport} title={title} />
        </div>
      );
    }

    const reportId = tab.id.replace("report-", "");
    const reportComponent = reportComponents.find((comp) => comp.id.toString() === reportId);

    if (reportComponent) {
      const Component = reportComponent.component;
      return <Component />;
    }

    return <div>Report not found</div>;
  };

  const renderTabHeader = (tab: TabItem) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px", minHeight: "20px" }}>
        <span>{tab.title}</span>
        {tab.isClosable ? (
          <Button
            icon="pi pi-times"
            className="p-button-rounded p-button-text p-button-sm"
            onClick={(e) => {
              e.stopPropagation();
              handleTabClose(tab.id);
            }}
            style={{
              width: "20px",
              height: "20px",
              fontSize: "10px",
              padding: "0",
            }}
          />
        ) : (
          <div style={{ width: "0px", height: "20px" }}></div>
        )}
      </div>
    );
  };

  return (
    <div style={{ padding: "1rem" }}>
      <style>
        {`
          .p-tabview .p-tabview-panels {
            padding: 0 !important;
            margin: 0 !important;
          }
          .p-tabview .p-tabview-panel {
            padding: 0 !important;
            margin: 0 !important;
          }
          .p-tabview .p-tabview-content {
            padding: 0 !important;
            margin: 0 !important;
          }
          /* Hover effect for report rows */
          .report-item {
            transition: background-color 0.2s ease;
          }
          .report-item:hover {
            background-color: #F1F3F5; /* light gray hover */
          }
        `}
      </style>
      <TabView
        activeIndex={activeIndex}
        onTabChange={(e) => setActiveIndex(e.index)}
        scrollable
        style={{ marginBottom: 0 }}
      >
        {tabs.map((tab) => (
          <TabPanel key={tab.id} header={renderTabHeader(tab)} style={{ padding: 0 }}>
            {generateTabContent(tab)}
          </TabPanel>
        ))}
      </TabView>
    </div>
  );
};

const ReportListComponent: React.FC<{
  reports: Report[];
  onNavigate: (report: Report) => void;
  title: string;
}> = ({ reports, onNavigate, title }) => {
  const { t } = useTranslation(['common']);
  return (
    <div className="card">
      <div className="report-list">
        {reports.map((report, index) => (
          <div
            key={report.id}
            className="report-item"
            style={{
              display: "flex",
              alignItems: "center",
              padding: "1rem",
              borderBottom: "1px solid #E9ECEF",
              gap: "1rem",
              cursor: "pointer",
            }}
            onClick={() => onNavigate(report)} // whole row clickable
          >
            {/* Number Circle */}
            <div
              style={{
                backgroundColor: "#6C757D",
                borderRadius: "50%",
                display: "flex",
                width: "40px",
                height: "40px",
                justifyContent: "center",
                alignItems: "center",
                color: "white",
                fontSize: "16px",
                fontWeight: "bold",
                flexShrink: 0,
              }}
            >
              {index + 1}
            </div>

            {/* Report Info */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: "16px",
                  fontWeight: "600",
                  color: "#495057",
                  marginBottom: "0.25rem",
                }}
              >
                {report.name}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  color: "#6C757D",
                }}
              >
                {report.code}
              </div>
              {report.description && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#ADB5BD",
                    marginTop: "0.25rem",
                  }}
                >
                  {report.description}
                </div>
              )}
            </div>

            {/* Navigation Button with dynamic tooltip */}
            <Button
              icon="pi pi-arrow-right"
              className="p-button-rounded p-button-text"
              onClick={(e) => {
                e.stopPropagation(); // prevent row click firing twice
                onNavigate(report);
              }}
              style={{
                backgroundColor: "#007BFF",
                borderColor: "#007BFF",
                color: "white",
              }}
              tooltip={t('Navigate to {{reportName}}', { reportName: report.name })}
              tooltipOptions={{ position: 'top' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default TabSystemComponent;
