import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import FolderService from "../../../../../services/folder";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeId: string;
  editDia: boolean;
  getGroups: () => void;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  selectedType: string;
}

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  name: string;
}

export const FolderGroupForm = ({
  submitted,
  setSubmitted,
  selectedNodeId,
  editDia,
  getGroups,
  setEditDia,
  isUpdate,
  setIsUpdate,
  selectedType,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const [groupRoles, setGroupRoles] = useState<any>([]);
  const [roles, setRoles] = useState<any>([]);

  const schema = yup.object({
    // roles: yup.array().min(1, t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    // reset,
    setValue,
    formState: { errors },
    // control
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
  }, [data]);

  useEffect(() => {
    getRoles();
  }, [editDia]);

  useEffect(() => {
    if (isUpdate) {
      getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);
  }, [isUpdate]);

  const getNodeInfoForUpdate = async (selectedNodeId: string) => {
    await FolderService.groupInfo(selectedNodeId, selectedType)
      .then(async (res: any) => {
        setData(res.data);
        // let orderedGroupRoles = res.data?.clientRoles?.ifm_facility_client?.map((item: any) => {
        //     return { name: item.replace("workspace_", "") }
        // })

        // setGroupRoles(orderedGroupRoles);
        // console.log("group roles response", orderedGroupRoles)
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

  const onSubmit = (data: any) => {
    if (editDia) {
      let roles = groupRoles.map((item: any) => {
        return { name: "workspace_" + item.name };
      });

      let updateNode: any = {};
      updateNode = {
        name: data?.name,
        roles: roles,
      };
      console.log(updateNode);

      FolderService.groupUpdate(selectedNodeId, updateNode, selectedType)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Group Updated"),
            life: 3000,
          });

          getGroups();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });

      setEditDia(false);
    }
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  // if (editDia && !data) {
  //     return (
  //         <div className="form-spinner">
  //             <ProgressSpinner />
  //         </div>
  //     )
  // }

  const getRoles = () => {
    WorkspaceGroupsService.findAllRoles({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((response) => {
        let roles = Array.from(response?.data?.roles);
        let orderedGroupRoles = response?.data?.roles?.map((item: any, key: any) => {
          return { name: item?.name };
        });
        setRoles(orderedGroupRoles);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
      });
  };

  return (
    <form>
      <Dialog
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "40%" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid">
              <div className="field col-12 md:col-12">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Name")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("name")}
                  style={{ width: "100%" }}
                  defaultValue={data?.name || ""}
                />
                <p style={{ color: "red" }}>{errors.name?.message}</p>
              </div>
            </div>
          </TabPanel>
        </TabView>
        {/* } */}
      </Dialog>
    </form>
  );
};
