import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import Workspace from "../../../services/workspace";
import useToast from "../../../hooks/useToast";
import { useTranslation } from "react-i18next";

interface WorkspaceDropdownProps {
  onChange: (value: any) => void;
}

export const WorkspaceDropdown = ({ onChange }: WorkspaceDropdownProps) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [workspacesData, setWorkspacesData] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedWS, setSelectedWS] = useState<any>(null);

  const getWorkspaces = () => {
    setLoading(true);
    Workspace.findAllWorkSpaces({
      page: 1,
      limit: 1000,
      orderBy: "createdAt",
    })
      .then((res) => {
        const temp = res.data.children?.map((child: any) => ({ ...child }));
        setWorkspacesData(temp);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    getWorkspaces();
  }, []);

  return (
    <div className="col-4 p-0 mb-4">
      <Dropdown
        value={selectedWS}
        onChange={(e) => {
          setSelectedWS(e.value);
          onChange(e.value);
        }}
        options={loading ? [] : workspacesData}
        optionLabel="name"
        editable={!loading}
        placeholder={loading ? t("Loading...") : t("Select a Site")}
        className="w-full"
        disabled={loading}
      />
    </div>
  );
};
