import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import { InputSwitch } from "primereact/inputswitch";
import { useEmployeesGuideQuery } from "@/graphql/queries/employee/employeeGuide.queries.general.hooks";
import { EmployeeCard } from "./EmployeeCard";
import { EmployeesGuideQuery } from "@/graphql/types/employee.generalTypes";
import { SortDirection } from "@/Enums/Common/common.enum";

interface SiteDirectoryProps {
  siteId?: string;
  siteListData?: any;
}

export const SiteDirectory: React.FC<SiteDirectoryProps> = ({ siteId, siteListData }) => {
  const { t } = useTranslation(["common"]);
  const [showActiveOnly, setShowActiveOnly] = useState(true);
  const workspaceId = siteListData?.sites?.[0]?.workSpace?.[0]?.uid;
  console.log("workspaceId", siteListData);
  const {
    data: employeesData,
    loading: employeesLoading,
    error: employeesError,
  } = useEmployeesGuideQuery({
    variables: {
      where: {
        // isActive: true, // Bu satırı kaldırıyoruz, filtrelemeyi localde yapacağız
        isDeleted: false,
        workSpaces_ALL: {
          referenceId: siteId,
        },
      },
      options: {
        sort: [{ firstName: SortDirection.Asc }, { lastName: SortDirection.Asc }],
      },
    },
    skip: !workspaceId,
  });

  // Aktif/Tümü filtreleme
  const filteredEmployees = useMemo(() => {
    if (!employeesData?.employees) return [];
    if (showActiveOnly) return employeesData.employees.filter((e) => e.isActive);
    return employeesData.employees;
  }, [employeesData, showActiveOnly]);

  // Group employees by tags
  const employeesByTag = useMemo(() => {
    if (!filteredEmployees) return {};
    const grouped: { [key: string]: EmployeesGuideQuery["employees"] } = {};
    filteredEmployees.forEach((employee) => {
      const tags = employee.tag || [];
      if (tags.length === 0) {
        if (!grouped["Tümü"]) grouped["Tümü"] = [];
        grouped["Tümü"].push(employee);
      } else {
        tags.forEach((tag) => {
          if (tag) {
            if (!grouped[tag]) grouped[tag] = [];
            grouped[tag].push(employee);
          }
        });
      }
    });
    return grouped;
  }, [filteredEmployees]);

  const sortedTags = useMemo(() => {
    const tags = Object.keys(employeesByTag);
    return tags.sort((a, b) => {
      if (a === "Tümü") return -1;
      if (b === "Tümü") return 1;
      return a.localeCompare(b);
    });
  }, [employeesByTag]);

  if (employeesLoading) {
    return (
      <div className="flex justify-content-center align-items-center" style={{ height: "400px" }}>
        <i className="pi pi-spin pi-spinner" style={{ fontSize: "2rem" }}></i>
      </div>
    );
  }

  if (employeesError) {
    return <div className="text-center text-red-500 p-4">{t("Error loading employees")}</div>;
  }

  if (sortedTags.length === 0) {
    return <div className="text-center p-4">{t("No employees found")}</div>;
  }

  // Üst bar: başlık ve switcher
  const renderHeader = () => (
    <div style={{ width: "100%", margin: 0, display: "flex", alignItems: "center", padding: "0 0 20px 0" }}>
      <span style={{ fontWeight: 600, fontSize: "1.15rem", flex: 1 }}>{t("Site employees")}</span>
      <span style={{ fontSize: "1rem", fontWeight: 500, marginRight: "8px" }}>{t("Active/All")}</span>
      <InputSwitch checked={showActiveOnly} onChange={(e) => setShowActiveOnly(e.value ?? false)} />
    </div>
  );

  // If only one tag exists, show without tabs
  if (sortedTags.length === 1) {
    const tag = sortedTags[0];
    const employees = employeesByTag[tag];
    return (
      <div className="site-directory" style={{ padding: "0 16px" }}>
        {renderHeader()}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {employees.map((employee) => (
            <EmployeeCard key={employee.pid || employee.name} employee={employee} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="site-directory" style={{ padding: "0 16px" }}>
      <div style={{ maxWidth: 800, width: "100%", margin: 0 }}>
        {renderHeader()}
        <TabView>
          {sortedTags.map((tag) => {
            const employees = employeesByTag[tag];
            return (
              <TabPanel key={tag} header={`${tag} (${employees.length})`}>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {employees.map((employee) => (
                    <EmployeeCard key={employee.pid || employee.name} employee={employee} />
                  ))}
                </div>
              </TabPanel>
            );
          })}
        </TabView>
      </div>
    </div>
  );
};
