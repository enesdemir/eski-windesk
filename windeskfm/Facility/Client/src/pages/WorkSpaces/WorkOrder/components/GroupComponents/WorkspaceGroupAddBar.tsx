import { yupResolver } from "@hookform/resolvers/yup";
import { t } from "i18next";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";
import AdminService, { ContainerType, OperationalType } from "../../../../../services/admin";

interface Params {
  setGroupsData: React.Dispatch<React.SetStateAction<any>>;
  getGroups: () => void;
  selectedWorkspaceId: any;
}

export const WorkspaceGroupAddBar = React.forwardRef(
  ({ setGroupsData, getGroups, selectedWorkspaceId }: Params, ref: React.Ref<any>) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });
    const [roles, setRoles] = useState<any>([]);
    const { toast } = useToast();
    // const [newGroupName, setNewGroupName] = useState<any>();
    const [selectedRoles, setSelectedRoles] = useState<any>([]);

    const [formData, setFormData] = useState<any>();
    const [loading, setLoading] = useState(false);

    const schema = yup.object({
      name: yup.string().required("Name is required"),
      // roles: yup.array().min(1).required("Role is required"),
    });

    const {
      register,
      handleSubmit,
      // watch,
      // reset,
      setValue,
      formState: { errors },
      control,
    } = useForm({
      defaultValues: {
        ...formData,
      },
      resolver: yupResolver(schema),
    });

    useEffect(() => {
      getRoles();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    //   useEffect(() => {
    //        console.log( watch((value, { name, type }) => console.log(value, name, type)));

    //     }, [watch]);

    const getRoles = () => {
      WorkspaceGroupsService.findAllRoles({
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      })
        .then((response) => {
          setRoles(response?.data?.roles);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 2000,
          });
        });
    };

    const selectIdAndName = (show: any) => {
      const { id, roleName: name } = show;
      return { id, name };
    };

    const handleAdd = async (newGroup: any) => {
      setLoading(true);
      await AdminService.createGroupForWorkspace(newGroup)
        .then(async (response) => {
          setLoading(false);
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: `${t("Group")} "` + newGroup?.groups?.[0]?.name + `" ${t("Created Successfully")}`,
            life: 3000,
          });

          setValue("name", "");
          setValue("roles", "");

          // if (selectedRoles) {
          //   let newRoles = {
          //     roles: selectedRoles.map(selectIdAndName),
          //   };

          //   await WorkspaceGroupsService.roleAssignGroup(response?.data?.id, newRoles)
          //     .then(async (roleResponse) => {
          //       getGroups();
          //     })
          //     .catch((error) => {
          //       toast?.current?.show({
          //         severity: "error",
          //         summary: t("Error"),
          //         detail: error.response ? error.response.data.message : error.message,
          //         life: 2000,
          //       });
          //     });
          //   // setNewGroupName("");
          //   setSelectedRoles("");
          // } else {
          getGroups();
          // }
        })
        .catch((error) => {
          setLoading(false);
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 2000,
          });
        });
    };

    const onSubmit = (data: any) => {
      let params = {
        containerId: +selectedWorkspaceId,
        containerType: ContainerType.WorkSpace,
        operationalType: OperationalType.OperationalGroup,
        groups: [
          {
            name: data?.name,
            path: "",
          },
        ],
      };
      handleAdd(params);
      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {},
      });
    };

    return (
      <div
        style={{
          // backgroundColor: "#f8f9fa",
          border: "1px solid #dee2e6",
          borderRadius: "4px",
        }}
        className="field col-12 md:col-12"
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ width: "100%", overflow: "auto" }}>
          <p>{t("Create New Group")}</p>
          <div style={{ display: "flex" }}>
            <div>
              <InputText
                autoComplete="off"
                {...register("name")}
                style={{ width: "100%" }}
                defaultValue={formData?.name || ""}
                placeholder={t("Group Name")}
              />
              <p style={{ color: "red" }}>{errors.name?.message}</p>
            </div>
            {/* <div>
              <Controller
                defaultValue={formData?.roles || []}
                {...register("roles")}
                name="roles"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    value={field.value}
                    onChange={(e) => {
                      field.onChange(e.value);
                      setSelectedRoles(e.value);
                    }}
                    options={roles}
                    optionLabel="name"
                    defaultValue={[]}
                    display="chip"
                    placeholder={t("Role")}
                    style={{ width: "100%" }}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.roles?.message}</p>
            </div> */}
            <div>
              <Button
                type="submit"
                value="Submit"
                icon="pi pi-check"
                label={t("Create")}
                className="p-button-sm"
                style={{ marginLeft: "1rem" }}
                loading={loading}
              />
            </div>
          </div>
        </form>
      </div>
    );
  },
);
