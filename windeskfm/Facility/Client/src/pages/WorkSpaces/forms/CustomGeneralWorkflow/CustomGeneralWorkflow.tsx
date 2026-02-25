import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

// import { useAppSelector } from "../../../../app/hook";
// import useToast from "../../../../hooks/useToast";
import { Node } from "../../../../interfaces/node";
import WorkflowService from "../../../../services/workflow";

// import WorkspaceGroupsService from "../../services/workspaceGroups";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  isDisabled?: boolean;
  selectedWorkflows: any;
  setSelectedWorkflows: any;
}

const CustomGeneralWorkflow = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  selectedWorkflows,
  setSelectedWorkflows,
}: Params) => {
  const [workflows, setWorkflows] = useState<Node[]>([]);
  // const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const getGeneralWorkflows = async () => {
    await WorkflowService.getGeneralWorkflows({ page: 1, limit: 100, orderBy: "ASC" }).then((res) => {
      let tempWorkflows = res.data.map((child: any) => ({
        name: child.name,
        id: child.id,
        default: child.default,
      }));
      setWorkflows(tempWorkflows);

      // let defaultWorkflow = tempWorkflows.filter((item: any) => item.default === true);
      // console.log(defaultWorkflow[0].id);

      // setSelectedWorkflows([defaultWorkflow[0].id]);

      // let hasContact = temp.some((item: any) => item.id == data);

      // // If the selected person is not on the displayed page, add the selected person to the list
      // if (hasContact === false && data !== undefined && data !== "") {

      //   ContactService.nodeInfoById(data).then(res2 => {

      //     let temp = {
      //       email: res2.data.properties.email,
      //       key: res2.data.properties.key,
      //       id: res2.data.id
      //     }
      //     setContactData((prev: any) => [...prev, temp])
      //   })
      //     .catch((err) => {
      //     })
      // }
    });
  };

  useEffect(() => {
    getGeneralWorkflows();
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
        // defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={selectedWorkflows}
            options={workflows}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              setSelectedWorkflows(e.value);
            }}
            filter
            // filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomGeneralWorkflow;
