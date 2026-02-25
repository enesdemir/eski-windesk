import { Dropdown } from "primereact/dropdown";
import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import useToast from "../../hooks/useToast";

import { Node } from "../../interfaces/node";
import UserService from "../../services/users";
import WorkspaceUsersService from "../../services/workspaceUsers";
import { SignumLoading } from "../SignumComponents";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  isDisabled?: boolean;
  setSelectedUser?: any;
  workspaceId: string;
}

const CustomWorkSpaceUser = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  setSelectedUser,
  workspaceId,
}: Params) => {
  const [workSpaceUsers, setWorkSpaceUsers] = useState<Node[]>([]);
  const [workSpaceUsersLoading, setWorkSpaceUsersLoading] = useState<boolean>(false);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const getWorkSpaceUser = async () => {
    setWorkSpaceUsersLoading(true);
    await WorkspaceUsersService.getUsersOfWorkspace(workspaceId, { page: 1, limit: 10000 }).then((res) => {
      let users = res?.data?.map((user: any) => {
        return { ...user?.properties, roles: user.roles };
      });

      setWorkSpaceUsers(users);

      let hasUser = users.some((item: any) => item.referenceId === data);

      // If the selected person is not on the displayed page, add the selected person to the list
      if (hasUser === false && data !== undefined && data !== "") {
        UserService.userInfo(data)
          .then((res2) => {
            let temp = res2.data.users;
            setWorkSpaceUsers((prev: any) => [...prev, temp]);
          })
          .catch((err) => {});
      }

      setWorkSpaceUsersLoading(false);
    })
      .catch((err) => {
        setWorkSpaceUsersLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.log("err from my open workorders", err);
      }
      )
      ;
  };

  useEffect(() => {
    getWorkSpaceUser();
  }, [workspaceId]);

  useEffect(() => {
    console.log("workspace users", workSpaceUsers);

  }, [workSpaceUsers]);
  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      {workSpaceUsersLoading  ? <SignumLoading/> :<Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            value={field.value}
            options={workSpaceUsers}
            optionLabel="username"
            optionValue="referenceId"
            onChange={(e) => {
              field.onChange(e.value);
              if (setSelectedUser !== undefined) {
                setSelectedUser(e.value);
              }
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={t("No Data Found")}
          />
        )}
      />}
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkSpaceUser;
