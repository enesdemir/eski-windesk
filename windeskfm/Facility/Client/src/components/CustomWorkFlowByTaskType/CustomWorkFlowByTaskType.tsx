import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";
import WorkflowService from "../../services/workflow";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  isDisabled?: boolean;
  workSpaceId?: any;
  taskType?: any;
  required?: string;
}

const CustomWorkFlowByTaskType = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  workSpaceId,
  taskType,
  required,
}: Params) => {
  const [workFlowData, setFlowData] = useState<Node[]>([]);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const getWorkFlowsByTaskType = async () => {
    let params = {
      page: 1,
      limit: 1000,
      orderBy: "ASC",
    };

    if (workSpaceId !== undefined && workSpaceId !== null && workSpaceId !== "") {
      await WorkflowService.getWorkflowsByTaskType(workSpaceId, taskType, params)
        .then((res) => {
          let tempWorkFlows = res.data.children.map((child: any) => ({
            name: child.name,
            id: child.id,
            labels: child.labels,
          }));
          setFlowData(tempWorkFlows);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Your Default Workspace Doesn't Have Proper Workflow"),
            life: 3000,
          });
          // toast?.current?.show({
          //   severity: "error",
          //   summary: t("Error"),
          //   detail: err.response ? err.response.data.message : err.message,
          //   life: 3000,
          // });
        });
    }
  };

  useEffect(() => {
    getWorkFlowsByTaskType();
  }, []);

  // const handleKeyDownContact = async (e: any) => {
  //   if (e.key === "Enter") {
  //     e.preventDefault()
  //     let _searchKey = await e.target.value;
  //     ContactService.findSearchByColumn({
  //       page: 1,
  //       limit: 100,
  //       orderBy: "ASC",
  //       orderByColumn: "email",
  //       searchColumn: "email",
  //       searchString: _searchKey,
  //       searchType: "CONTAINS"
  //     })
  //       .then((response) => {
  //         setContactData(response.data.children.map((child: any) => ({
  //           email: child.email,
  //           key: child.key,
  //           id: child.id
  //         })
  //         ));

  //         _searchKey = "";
  //       })
  //       .catch((err) => {
  //         toast?.current?.show({
  //           severity: "error",
  //           summary: "Error",
  //           detail: err.response ? err.response.data.message : err.message,
  //           life: 2000,
  //         });
  //       });
  //   }
  // }

  // const handleChangeContact = (e: any) => {
  //   if (e.target.value === "") {
  //     getContact();
  //   }
  // }

  // const filterTemplate = (event: any, options: any) => {

  //   return (
  //     <span className="p-input-icon-left" style={{ width: "100%" }}>
  //       <i className="pi pi-search" />
  //       <InputText style={{ width: "100%" }} onKeyDown={handleKeyDownContact} onChange={handleChangeContact} placeholder={t("Search")} />
  //     </span>
  //   )
  // }

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={+data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={workFlowData}
            optionLabel="name"
            // optionValue="id"
            onChange={(e) => {
              console.log(e.value);

              field.onChange(e.value);
            }}
            filter
            // filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            className={required}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkFlowByTaskType;
