import { Dropdown } from "primereact/dropdown";
import React, { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { useAllWorkSpacesQuery } from "../../graphql/queries/workorder/workSpaces.queries.general.hooks";
import useToast from "../../hooks/useToast";

interface Params {
  fieldLabel?: string;
  name?: string;
  placeholder?: string;
  control?: any;
  errors?: any;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  stateType?: string;
  selectedWorkspace: any;
  setSelectedWorkspace: React.Dispatch<React.SetStateAction<any>>;
}

const CustomWorkSpaces = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  required,
  stateType,
  selectedWorkspace,
  setSelectedWorkspace,
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useAllWorkSpacesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        realm: auth.auth.realm,
      },
      parentOfWorkSpacesWhere2: {
        isDeleted: false,
      },
    },
  });

  const newWorkSpaces = (data: any) => {
    if (!data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.length) return [];

    const workspaces = data?.workSpaceMains?.[0]?.parentOfWorkSpaces?.map((item: any) => {
      return {
        name: item?.name,
        id: item?.id,
        labels: item?.labels,
      };
    });
    

    return workspaces;
  };

  const memorizedWorkSpaces = useMemo(() => newWorkSpaces(data), [data]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel || "")}
      </h5>

          <Dropdown
            value={selectedWorkspace}
            className={required}
            options={memorizedWorkSpaces}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {

              setSelectedWorkspace && setSelectedWorkspace(e.value);
            }}
            filter
            placeholder={t(placeholder || "")}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            showClear
            emptyMessage={t("No Data Found")}
          />
       


    </>
  );
};

export default CustomWorkSpaces;
