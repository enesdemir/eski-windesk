import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import useToast from "../../hooks/useToast";
import UserService from "../../services/users";
import { useTranslation } from "react-i18next";

export default function GroupsDataDropdown() {
  const { t } = useTranslation(["common"]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingCount, setLoadingCount] = useState(false);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const [groupsData, setGroupsData] = useState<any>([]);
  const { toast } = useToast();

  useEffect(() => {
    getGroups();
  }, []);

  const getGroups = async () => {
    setLoading(true);
    setLoadingCount(true);
    UserService.findAllGroups({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((response) => {
        let temp = response.data.groups.map((group: any) => ({
          name: group.name,
          path: group.path,
          id: group.id,
        }));
        console.log("temp:", response.data.groups);
        setGroupsData(temp);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleAddGroup = () => {
    console.log("selected group:", selectedGroup);
  };

  return (
    <div style={{ display: "flex", flexDirection: "row", justifyContent: "space-between" }}>
      <Dropdown
        value={selectedGroup}
        options={groupsData}
        optionLabel="name"
        optionValue="id"
        onChange={(e) => {
          setSelectedGroup(e.value);
        }}
        filter
        placeholder={"Select group"}
        style={{ width: "100%" }}
        disabled={false}
        emptyMessage={t("No Data Found")}
      />
      <Button label="Add" onClick={handleAddGroup} style={{ marginLeft: "0.5em" }} />
    </div>
  );
}
