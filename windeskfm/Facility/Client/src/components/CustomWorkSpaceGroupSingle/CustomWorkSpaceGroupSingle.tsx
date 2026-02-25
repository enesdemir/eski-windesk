import { MultiSelect } from "primereact/multiselect";
import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useWorkSpaceGroupsLazyQuery } from "../../graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { Dropdown } from "primereact/dropdown";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  className?: string;
  isDisabled?: boolean;
  workSpaceId?: any;
  setSelectedGroups?: any;
}

const CustomWorkSpaceGroupSingle = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  className,
  isDisabled,
  workSpaceId,
  setSelectedGroups,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [getWorkSpaceGroups, { data: workSpaceGroupsData }] = useWorkSpaceGroupsLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        id: workSpaceId,
      },
      usingWorkspaceAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    getWorkSpaceGroups();
  }, [workSpaceId]);

  const newWorkSpaceGroupData = (res: any) => {
    if (!res?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups) return [];
    let workSpaceGroups;
    if (res?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups) {
      workSpaceGroups = res?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups.map((group: any) => {
        return {
          id: group?.id,
          name: group?.name,
        };
      });
    }

    return workSpaceGroups;
  };

  const memorizedWorkSpaceGroupsData = useMemo(() => newWorkSpaceGroupData(workSpaceGroupsData), [workSpaceGroupsData]);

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
            options={memorizedWorkSpaceGroupsData}
            optionLabel="name"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
            }}
            filter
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

export default CustomWorkSpaceGroupSingle;
