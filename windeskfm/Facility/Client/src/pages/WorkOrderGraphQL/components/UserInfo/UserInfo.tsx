import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { InputText } from "primereact/inputtext";

import { useAppSelector } from "@/app/hook";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";

interface Params {
  userId: string;
}

export const UserInfo = ({ userId }: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const { data, loading, error } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: userId,
      },
    },
    skip: userId !== undefined ? false : true,
  });

  const userMapper = (userData: GetUsersWithoutWorkspacesByIdQuery) => {
    const user = userData.users?.[0]?.parentOfUsers?.[0];
    return user;
  };

  const memoizedData = useMemo(() => (data ? userMapper(data) : undefined), [data]);

  return (
    <>
      {loading && <p>{t("Loading...")}</p>}
      <InputText
        value={memoizedData ? `${memoizedData?.firstName} ${memoizedData?.lastName}` : "-"}
        style={{ width: "100%" }}
        disabled
      />
    </>
  );
};

export default UserInfo;
