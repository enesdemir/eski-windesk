import React, { useState } from "react";
import { JobApplicationForm } from "./components/JobApplicationForm";
import { JobApplicationTable } from "./components/JobApplicationTable";
import { JobApplicationFormData, JobApplicationRawData, JobApplicationTableData } from "./types";
import { TabPanel, TabView } from "primereact/tabview";
import { useTranslation } from "react-i18next";
import { ApplicationStatus } from "@/graphql/types/employee.generalTypes.d";

const JobApplications = () => {
  const { t } = useTranslation(["common"]);
  const [showForm, setShowForm] = useState(false);
  const [tableRefetch, setTableRefetch] = useState<(() => void) | null>(null);
  const [editingApplication, setEditingApplication] = useState<JobApplicationTableData | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const handleAddApplication = (data: JobApplicationFormData) => {
    console.log("Job application saved:", data);
    setShowForm(false);
    setIsEditMode(false);
    setEditingApplication(null);
    if (tableRefetch) {
      tableRefetch();
    }
  };

  const handleEditApplication = (application: JobApplicationTableData) => {
    setEditingApplication(application);
    setIsEditMode(true);
    setShowForm(true);
  };

  const handleRefetchChange = (refetch: () => void) => {
    setTableRefetch(() => refetch);
  };

  const handleAddClick = () => {
    setEditingApplication(null);
    setIsEditMode(false);
    setShowForm(true);
  };

  const handleFormHide = () => {
    setShowForm(false);
    setIsEditMode(false);
    setEditingApplication(null);
  };

  return (
    <div>
      <TabView className="col-12">
        <TabPanel header={t("All Applications")}>
          <JobApplicationTable
            onAddClick={handleAddClick}
            onRefetchChange={handleRefetchChange}
            onEdit={handleEditApplication}
          />
        </TabPanel>
        <TabPanel header={t("Approved / To Hire")}>
          <JobApplicationTable
            onAddClick={handleAddClick}
            onRefetchChange={handleRefetchChange}
            onEdit={handleEditApplication}
            statusFilter={[ApplicationStatus.Approved, ApplicationStatus.AwaitingEmployment]}
          />
        </TabPanel>
        <TabPanel header={t("Rejected")}>
          <JobApplicationTable
            onAddClick={handleAddClick}
            onRefetchChange={handleRefetchChange}
            onEdit={handleEditApplication}
            statusFilter={ApplicationStatus.Rejected}
            columnsMode="rejected"
          />
        </TabPanel>
      </TabView>

      <JobApplicationForm
        visible={showForm}
        onHide={handleFormHide}
        onSubmit={handleAddApplication}
        isEditMode={isEditMode}
        editingData={editingApplication}
      />
    </div>
  );
};

export default JobApplications;
