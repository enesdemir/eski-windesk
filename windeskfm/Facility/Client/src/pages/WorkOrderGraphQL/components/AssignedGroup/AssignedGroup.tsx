import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { InputText } from "primereact/inputtext";

import { useAppSelector } from "@/app/hook";
import { useWorkSpaceGroupsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";


interface Params {
  workspaceId: string;
  workspaceGroupId: string;
}

export const AssignedGroup = ({ workspaceId, workspaceGroupId }: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useWorkSpaceGroupsQuery({
    variables: {
      where: {
        id: +workspaceId,
        isDeleted: false,
      },
      usingWorkspaceAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
        id: +workspaceGroupId,
      },
    },
    skip: workspaceGroupId !== undefined ? false : true,
  });

  const mapper = (groupData: WorkSpaceGroupsQuery) => {
    const group = groupData?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups?.[0];
    return group;
  };

  const memoizedData = useMemo(() => (data ? mapper(data) : undefined), [data]);

  return (
    <>
      {loading && <p>{t("Loading...")}</p>}
      <InputText value={memoizedData?.name ?? "-"} style={{ width: "100%" }} disabled />
    </>
  );
};

export default AssignedGroup;
