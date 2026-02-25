import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import UserClassificationService from "@/services/userclassifications";
import { Dropdown } from "primereact/dropdown";
import { useRequestTypesQuery } from "@/graphql/queries/workorder/requestType.queries.general.hooks";
import { MultiSelect } from "primereact/multiselect";
import { useRequestTypeByQuery, useRequestTypeByWorkSpaceQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";
import i18n from "@/i18n";
import { content } from "html2canvas/dist/types/css/property-descriptors/content";
import { RequestTypeByWorkSpaceQuery } from "@/graphql/types/workorder.generalTypes";
interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;

  className?: string;
  required?: string;
  onChange?: any;
  isDisabled?: boolean;
  workSpaceId: string; // Added workSpaceId to filter request types by workspace
  language: string; // Added language to filter request types by language
}

const CustomRequestTypeByWorkspace = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,

  className,
  required,
  isDisabled,
  onChange,
  workSpaceId,
  language
}: Params) => {
  const { t } = useTranslation(["common"]);
  const currentLanguage = i18n.language;

  const {
    data: dataRequestTypes,
    loading,
    error,
  } = useRequestTypeByWorkSpaceQuery({
    variables: {
      where: {
        id: +workSpaceId,
        isCanceled: false,
        isDeleted: false
      },
      workSpaceEnvironmentsConnectionWhere2: {
      edge: {
        isCanceled: false,
        isDeleted: false
      },
      node: {
        isCanceled: false,
        isDeleted: false
      }
    },
    requestTypeByConnectionWhere2: {
      edge: {
        isCanceled: false,
        isDeleted: false
      },
      node: {
        isCanceled: false,
        isDeleted: false,
        language: language
      
        }
      },
  },
});

  const mappedData = (data: RequestTypeByWorkSpaceQuery) => {
    if (!dataRequestTypes?.workSpaces?.[0]?.workSpaceEnvironmentsConnection?.edges?.[0]?.
         node?.requestTypeByConnection?.edges?.length) return [];

    const reqTypes= dataRequestTypes?.workSpaces?.[0]?.workSpaceEnvironmentsConnection?.edges?.[0]?.
         node?.requestTypeByConnection?.edges.map((reqType) => {
      return {
        code: reqType?.node?.code,
        name: reqType?.node?.name
      };
    });
    return reqTypes;
  };

  const memoizedData = useMemo(() => (dataRequestTypes ? mappedData(dataRequestTypes) : []), [dataRequestTypes]);


  return (
         <>
           <h5 className={className} style={{ marginBottom: "0.5em" }}>
             {t(fieldLabel)}
           </h5>
           <Controller
             name={name}
             control={control}
             render={({ field }) => (
               <Dropdown
                 value={field.value}
                 className={required}
                 options={memoizedData || []}
                 optionLabel="name"
                 optionValue="code"
                 onChange={(e) => {
                   field.onChange(e.value);
                 }}
                 filter
                 placeholder={t(placeholder)}
                 style={{ width: "100%" }}
                 disabled={isDisabled ? isDisabled : false}
                 showClear
                 emptyMessage={t("No Data Found")}
           
               />
             )}
           />
           <p style={{ color: "red" }}>{errors[name]?.message}</p>
         </>
  );
};
export default CustomRequestTypeByWorkspace;
