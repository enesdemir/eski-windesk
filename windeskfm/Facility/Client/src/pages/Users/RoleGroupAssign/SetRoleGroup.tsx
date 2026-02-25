import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { PickList } from "primereact/picklist";
import { Toolbar } from "primereact/toolbar";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import UserService from "../../../services/users";

interface Node {
  id: string;
  assetIdentifier: string;
  barCode: string;
  description: string;
  installationDate: string;
  name: string;
  serialNo: string;
  tag: string[];
  tagNumber: string;
  warrantyDurationLabor: string;
  warrantyDurationParts: string;
  warrantyStartDate: string;
  cantDeleted: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm: string;
  children: Node[];
  label: string;
  nodeType: string;
  selectable: boolean;
}

const SetRoleGroup = () => {
  const [roles, setRoles] = useState<Node[]>([]);
  const [allRoles, setAllRoles] = useState<Node[]>([]);
  const [groups, setGroups] = useState<Node[]>([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedGroupRoles, setSelectedGroupRoles] = useState<Node[]>([]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 100,
    page: 0,
    orderByColumn: ["name"],
    sortField: null || undefined,
    sortOrder: 1,
  });
  const [addDia, setAddDia] = useState<boolean>(false);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getRoles = async () => {
    await UserService.findAllRoles({
      page: lazyParams.page + 1,
      limit: 100,
      orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
    })
      .then((response) => {
        setRoles(response.data.roles);
        setAllRoles(response.data.roles);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const getGroups = async () => {
    await UserService.findAllGroups({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
    })
      .then((response) => {
        setGroups(response.data.groups);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const getSelectedGroupRoles = async () => {
    if (selectedGroup.length > 0) {
      await UserService.groupInfo(selectedGroup)

        .then(async (res) => {
          if (res.data.clientRoles?.ifm_facility_client === undefined) {
            setSelectedGroupRoles([]);
            setRoles(allRoles);
          } else {
            setSelectedGroupRoles(res.data.clientRoles?.ifm_facility_client);

            let toRemove = new Set(res.data.clientRoles?.ifm_facility_client);
            let difference = allRoles.filter((x: any) => !toRemove.has(x.name));
            setRoles(difference);
          }
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  useEffect(() => {
    getRoles();
    getGroups();
  }, []);

  useEffect(() => {
    getSelectedGroupRoles();
  }, [selectedGroup]);

  const onMoveToTarget = async (event: any) => {
    let params = {
      roles: [
        {
          id: event.value[0].id,
          name: event.value[0].name,
        },
      ],
    };

    if (selectedGroup !== "") {
      await UserService.roleAssignGroup(selectedGroup, params)
        .then(async (res) => {
          getSelectedGroupRoles();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please select a group"),
        life: 3000,
      });
    }
  };

  const onMoveToSource = async (event: any) => {
    await UserService.roleInfo(event.value)
      .then(async (res) => {
        let params = {
          roles: [
            {
              id: res.data.roles[0].id,
              name: res.data.roles[0].name,
            },
          ],
        };

        await UserService.roleRemoveGroup(selectedGroup, params)
          .then(async (res) => {
            getSelectedGroupRoles();
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
          });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const sourceItemTemplate = (item: any) => {
    return (
      <div className="item">
        <div className="list-detail">
          <h5 className="mb-2">{item.name}</h5>
        </div>
      </div>
    );
  };

  const targetItemTemplate = (item: any) => {
    return (
      <div className="item">
        <div className="list-detail">
          <h5 className="mb-2">{item}</h5>
        </div>
      </div>
    );
  };

  const onGroupChange = (e: any) => {
    setSelectedGroup(e.value);
  };

  const filterTemplate = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  const handleKeyDown = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      UserService.findSearchGroups({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        // orderByColumn: "name",
        searchColumn: "search",
        searchString: _searchKey,
      })
        .then((response) => {
          console.log(response.data);

          setGroups(response.data.groups);
          _searchKey = "";
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const handleChange = (e: any) => {
    if (e.target.value === "") {
      getGroups();
    }
  };

  const leftContents = (
    <>
      <Dropdown
        value={selectedGroup}
        options={groups}
        onChange={onGroupChange}
        optionLabel="name"
        optionValue="id"
        filter
        filterTemplate={filterTemplate}
        placeholder={t("Select Group")}
        style={{ width: "20rem" }}
        emptyMessage={t("No Data Found")}

      />
    </>
  );

  return (
    <>
      <div>
        <Toolbar left={leftContents} />
      </div>
      <div className="card mt-2">
        <PickList
          source={roles}
          target={selectedGroupRoles}
          sourceItemTemplate={sourceItemTemplate}
          targetItemTemplate={targetItemTemplate}
          sourceHeader={t("Roles")}
          targetHeader={t("Assigned Roles")}
          sourceStyle={{ height: "342px" }}
          targetStyle={{ height: "342px" }}
          onMoveToTarget={onMoveToTarget}
          onMoveToSource={onMoveToSource}
          filterBy="name"
          sourceFilterPlaceholder={t("Search")}
          targetFilterPlaceholder={t("Search")}
          showSourceControls={false}
          showTargetControls={false}
        />
      </div>
    </>
  );
};

export default React.memo(SetRoleGroup);
