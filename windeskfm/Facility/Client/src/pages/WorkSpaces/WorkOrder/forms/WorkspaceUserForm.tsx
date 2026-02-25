import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import { TabPanel, TabView } from "primereact/tabview";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../hooks/useToast";
import WorkspaceGroupsService from "../../../../services/workspaceGroups";
import WorkspaceUsersService from "../../../../services/workspaceUsers";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  editDia: boolean;
  getUsers: () => void;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  selectedNode: any;
}

// interface Node {
//   cantDeleted: boolean;
//   children: Node[];
//   description: string;
//   isActive: boolean;
//   isDeleted: boolean;
//   name: string;
// }

export const WorkspaceUserForm = ({
  submitted,
  setSubmitted,
  selectedNode,
  editDia,
  getUsers,
  setEditDia,
  isUpdate,
  setIsUpdate,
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
    roles: yup.array().min(1, t("This area is required.")),
  });

  const {
    register,
    handleSubmit,
    // reset,
    setValue,
    formState: { errors },
    control,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted]);

  useEffect(() => {
    data &&
      Object.keys(data).forEach(function (key, index) {
        setValue(key, data[key]);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    getRoles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editDia]);

  useEffect(() => {
    if (isUpdate) {
      // getNodeInfoForUpdate(selectedNodeId);
    }
    setIsUpdate(false);

    //?-----------------------------------------
    selectedNode &&
      Object.keys(selectedNode).forEach(function (key, index) {
        setValue(key, selectedNode[key]);

        if (key === "roles") {
          setGroupRoles(selectedNode[key]);
        }
      });

    //?-----------------------------------------
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUpdate]);

  // const getNodeInfoForUpdate = async (selectedNodeId: string) => {
  //     // await WorkspaceGroupsService.groupInfo(selectedNodeId)
  //     //     .then(async (res) => {
  //     //         setData(res.data);
  //     //         let orderedGroupRoles = res.data?.clientRoles?.ifm_facility_client?.map((item: any) => {
  //     //             return { name: item.replace("workspace_", "") }
  //     //         })

  //     //         setGroupRoles(orderedGroupRoles);
  //     //     })
  //     //     .catch((err) => {
  //     //         toast?.current?.show({
  //     //             severity: "error",
  //     //             summary: t("Error"),
  //     //             detail: err.response ? err.response.data.message : err.message,
  //     //             life: 4000,
  //     //         });
  //     //     });
  //     setData({});
  // };

  const onSubmit = (data: any) => {
    if (editDia) {
      let roles = groupRoles?.map((item: any) => {
        return {
          name: item.roleName,
          id: item.id,
        };
      });

      let userUpdateRoles = {
        roles: roles,
      };

      WorkspaceUsersService.updateUserRoles(selectedNode?.id, userUpdateRoles)
        .then(async (res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Group Updated"),
            life: 3000,
          });

          getUsers();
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
          return {
            name: item?.name,
            id: item?.id,
            roleName: item?.roleName,
          };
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
        style={{ width: "80vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        {/* {editDia && !data ?
                    <div className="form-spinner">
                        <ProgressSpinner />
                    </div> : */}

        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid">
              <div className="field col-12 md:col-6">
                <h5 style={{ marginBottom: "0.5em" }}>{t("User Name")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("username")}
                  style={{ width: "100%" }}
                  defaultValue={data?.username || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.username?.message}</p>
              </div>

              <div className="field col-12 md:col-6">
                <h5 style={{ marginBottom: "0.5em" }}>{t("First Name")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("firstName")}
                  style={{ width: "100%" }}
                  defaultValue={data?.firstName || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.firstName?.message}</p>
              </div>

              <div className="field col-12 md:col-6">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Last Name")}</h5>
                <InputText
                  autoComplete="off"
                  {...register("lastName")}
                  style={{ width: "100%" }}
                  defaultValue={data?.lastName || ""}
                  disabled
                />
                <p style={{ color: "red" }}>{errors.lastName?.message}</p>
              </div>

              <div className="field col-12 md:col-6">
                <h5 style={{ marginBottom: "0.5em" }}>{t("Roles")}</h5>

                <Controller
                  defaultValue={data?.roles || []}
                  name="roles"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      value={groupRoles}
                      filter
                      onChange={(e) => {
                        field.onChange(e.value);
                        setGroupRoles(e.value);
                      }}
                      options={roles}
                      optionLabel="name"
                      defaultValue={["workspace_admin"]}
                      display="chip"
                      placeholder="Select role"
                      style={{ width: "100%" }}
                      minLength={1}
                    />
                  )}
                />
                <p style={{ color: "red" }}>{errors.roles?.message}</p>
              </div>
            </div>
          </TabPanel>
        </TabView>
        {/* } */}
      </Dialog>
    </form>
  );
};
