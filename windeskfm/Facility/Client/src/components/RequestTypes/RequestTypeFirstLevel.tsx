import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useState } from "react";
import { Controller, set } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useGetIssueRequestTypeFirstLevelsQuery } from "@/graphql/queries/workorder/workSpaces.classification.queries.general.hooks";
import i18n from "@/i18n";

interface Params {
  
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  required?: boolean
  selectedIssueRequestTypes?: any;
  setSelectedIssueRequestTypes?: any;
  fieldLabel?: string;
  
}

const CustomIssueRequestTypeFirstLevel= ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  selectedIssueRequestTypes,
  setSelectedIssueRequestTypes


}: Params) => {
  
  const { t } = useTranslation(["common"]);
  const [allIssueRequestTypes, setAllIssueRequestTypes] = useState<any[]>([]);
  const currentLanguage = i18n.language;

  const {
    data: dataAllIssueRequestTypes,
    loading,
    error,
  } = useGetIssueRequestTypeFirstLevelsQuery({
    variables: {
    }
    
  });


  useEffect(() => {


 
    const  issueRequestTypes =         (
              dataAllIssueRequestTypes?.workOrderClassificationQueries?.[0] as Record<string, any>
            )?.[`issueRequestTypeFirstLevels_${currentLanguage}`]?.map((issueRequestTypeFirstLevel: any) => ({
              label: issueRequestTypeFirstLevel?.name,
              value: issueRequestTypeFirstLevel?.code
            }))
            
  setAllIssueRequestTypes(issueRequestTypes);
  } , [dataAllIssueRequestTypes]
)


    console.log("selectedIssueRequestTypes***************************************....**********************",selectedIssueRequestTypes)
  
  return (
    <>
      {/* <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t("Issue Request Types")}
      </h5> */}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={selectedIssueRequestTypes}
            //value={field.value}
            options={allIssueRequestTypes}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => {
              field.onChange(e.value);
              setSelectedIssueRequestTypes(e.value);
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            required= {required}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomIssueRequestTypeFirstLevel;
