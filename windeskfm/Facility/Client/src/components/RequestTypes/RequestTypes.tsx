import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Node } from "../../interfaces/node";
import UserClassificationService from "@/services/userclassifications";
import { Dropdown } from "primereact/dropdown";
import { useRequestTypesQuery } from "@/graphql/queries/workorder/requestType.queries.general.hooks";
import { MultiSelect } from "primereact/multiselect";
import { useRequestTypeByQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";
import i18n from "@/i18n";
interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  required?: string;
  onChange?: any;
  disabled?: boolean;
}

const CustomRequestType = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  required,
  onChange,
  disabled = false
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [requestTypes, setRequestTypes] = useState<any[]>([]);
  const currentLanguage = i18n.language;

  const {
    data: dataRequestTypes,
    loading,
    error,
  } = useRequestTypeByQuery({
    variables: {
      workSpacesWhere2: {
        id_IN: data.map((item: any) => item.value),
        workSpaceEnvironments: {
          requestTypeBy_SOME: {
            language: currentLanguage,
          },
        },
      },
      requestTypeByConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  // useEffect(() => {
  //   // if (dataRequestTypes) {
  //   //   setRequestTypes(
  //   //     dataRequestTypes?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.edges
  //   //       ?.filter((val) => val?.node?.language === currentLanguage)
  //   //       .map((val) => val?.node) || [],
  //   //   );
  //   // }
  // }, [dataRequestTypes, data]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        defaultValue={data || ""}
        name={name}
        control={control}
        render={({ field }) => (
          <MultiSelect
            value={field.value}
            options={dataRequestTypes?.workSpaces.flatMap((workSpace) =>
              workSpace.workSpaceEnvironments.requestTypeByConnection.edges
                ?.filter((val) => val?.node?.language === currentLanguage)
                .map((item) => ({
                  label: "(" + workSpace.name + ") " + item.node.name,
                  value: { code: item.node.code, id: workSpace.id },
                })),
            )}
            onChange={(e) => {
              field.onChange(e.value);
              if (onChange) {
                onChange(
                  e.value.map((val: any) => ({
                    value: val,
                    label: dataRequestTypes?.workSpaces.flatMap((workSpace) =>
                      workSpace.workSpaceEnvironments.requestTypeByConnection.edges
                        ?.filter((value) => e.value.map((val: any) => val.code).includes(value?.node?.code))
                        .map((item) => ({
                          id: workSpace.id,
                          item,
                        })),
                    ),
                  })),
                );
              }
            }}
            placeholder={placeholder}
            multiple
            style={{ width: "100%" }}
            className={required}
            disabled={disabled}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors.workspace?.message}</p>
    </>
  );
};
export default CustomRequestType;
