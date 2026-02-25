import { useAppSelector } from "@/app/hook";
import { SignumPickList } from "@/components/SignumComponents/SignumPickList";
import { useCompositeRolesNodesQuery } from "@/graphql/queries/user/userCompositeRoles.queries.general.hooks";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import AdminService from "../../../services/admin";
import useToast from "@/hooks/useToast";
import { Button } from "primereact/button";
import { Tooltip } from "primereact/tooltip";

interface Params {
  selectedUser: any;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setAssignRolesLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const CompositeRolesPickList = ({ selectedUser, submitted, setSubmitted, setAssignRolesLoading }: Params) => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();

  const [source, setSource] = useState<any>([]);
  const [target, setTarget] = useState<any>([]);

  const [userRolesLoading, setUserRolesLoading] = useState<boolean>(false);
  const [userRoles, setUserRoles] = useState<any[]>([]);

  const {
    data: compositeRolesData,
    loading: compositeRolesDataLoading,
    error: compositeRolesDataError,
    refetch: compositeRolesRefetch,
  } = useCompositeRolesNodesQuery({
    variables: {
      where: {
        realm: auth?.auth?.realm,
        isDeleted: false,
      },
      childrenOfCompositeNodeWhere2: {
        realm: auth?.auth?.realm,
        isDeleted: false,
      },
    },
  });

  useEffect(() => {
    //note +
    setTarget(mappedUserGlobalRoles(userRoles));
  }, [userRoles]);

  useEffect(() => {
    //note +
    setSource(mappedCompositeRoles(compositeRolesData));
  }, [compositeRolesData, userRoles]);

  useEffect(() => {
    //note +
    if (submitted) {
      assignOrRemoveGlobalRolesForUser();
    }
  }, [submitted]);

  useEffect(() => {
    compositeRolesRefetch();
  }, [userRoles]);

  const mappedCompositeRoles = (compositeRoles: any) => {
    const filteredRoles = compositeRoles?.compositeRolesNodes?.[0]?.childrenOfCompositeNode?.filter((role: any) => {
      // Check if the role's id is not included in userRoles array
      return !userRoles.some((userRole: any) => userRole.id === role.referenceId);
    });

    const mappedCompositeRoles = filteredRoles?.map((compositeRole: any) => {
      return {
        name: compositeRole.name,
        displayName: compositeRole.displayName,
        description: compositeRole.description,
        subs: compositeRole.subs,
        //   isDeleted: compositeRole.isDeleted,
        //   realm: compositeRole.realm,
        //   referenceId: compositeRole.referenceId,
        id: compositeRole.referenceId,
      };
    });

    return mappedCompositeRoles;
  };

  const memoizedCompositeRoles = useMemo(() => {
    return mappedCompositeRoles(compositeRolesData);
  }, [mappedCompositeRoles]);

  const customItemTemplate = (role: any) => {
    console.log(role);
    return (
      <div>
        <Tooltip
          className="bg-blue-300 border-round-xl"
          style={{ fontSize: "1.1rem", width: "45vw" }}
          target={".composite_sub_roles" + role.id}
          content={`${
            role.subs
              ? JSON.stringify(role.subs.map((item: string, index: number) => (index === 0 ? item : " " + item)))
                  .replace(/"/g, "")
                  .replace("[", "")
                  .replace("]", "")
              : ""
          }`}
        />
        <div className="flex justify-content-between align-items-center w-100 ">
          <h5 className="mb-2">{role.displayName}</h5>
          <Button
            className={"composite_sub_roles" + role.id}
            size="small"
            icon="pi pi-info"
            severity="secondary"
            aria-label="Show sub roles"
            rounded
            text
            raised
          />
        </div>
      </div>
    );
  };

  const getGlobalRolesOfUser = async () => {
    setUserRolesLoading(true);
    console.log("selectedUser", selectedUser);
    await AdminService.findAllRolesOfUser(selectedUser?.referenceId)
      .then((res) => {
        let filteredRoles = res?.data?.filter((role: any) => {
          return role.description?.includes("v1"); //later check if role.composite is true
        });
        setUserRoles(filteredRoles);
        setUserRolesLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data?.message : err.message,
          life: 2000,
        });
        console.log(err);
        setUserRolesLoading(false);
      });
  };

  useEffect(() => {
    getGlobalRolesOfUser();
  }, []);

  const mappedUserGlobalRoles = (userGlobalRolesParam: any) => {
    let mappedRoles = userGlobalRolesParam.map((role: any) => {
      return {
        displayName: role.name,
        name: role.name,
        id: role.id,
      };
    });
    return mappedRoles;
  };

  const findWillBeAddOrRemovedRoles = () => {
    let willBeAddedRoles = target?.filter((role: any) => {
      return !userRoles.some((userRole: any) => userRole.id === role.id);
    });
    let willBeRemovedRoles = userRoles.filter((userRole: any) => {
      return !target.some((role: any) => role.id === userRole.id);
    });
    return {
      willBeAddedRoles,
      willBeRemovedRoles,
    };
  };

  const resetValues = () => {
    setTarget([]);
    setSource([]);
    setSubmitted(false);
    setAssignRolesLoading(false);
  };

  const refetchDatas = () => {
    getGlobalRolesOfUser();
    compositeRolesRefetch();
  };

  const assignOrRemoveGlobalRolesForUser = async () => {
    let { willBeAddedRoles, willBeRemovedRoles } = findWillBeAddOrRemovedRoles();

    if (willBeAddedRoles.length === 0 && willBeRemovedRoles.length === 0) {
      toast?.current?.show({
        severity: "info",
        summary: t("Info"),
        detail: t("No changes have been made"),
        life: 2000,
      });
    } else {
      let submitRoles = target?.map((role: any) => {
        return {
          name: role?.name,
          id: role?.id,
        };
      });

      let params = {
        roles: submitRoles,
      };

      setAssignRolesLoading(true);
      await AdminService.updateGlobalRolesOfUser(selectedUser?.referenceId, params)
        .then((res) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Roles updated for selected user successfully"), //todo translate
            life: 2000,
          });
          resetValues();
          refetchDatas();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data?.message : err.message,
            life: 2000,
          });
          console.log(err);
          setAssignRolesLoading(false);
        });
    }
    setSubmitted(false);
  };

  return (
    <div>
      <SignumPickList
        source={source}
        setSource={setSource}
        target={target}
        setTarget={setTarget}
        customItemTemplate={customItemTemplate}
        sourceTitle={t("Available Roles")} //todo translate
        targetTitle={t("Selected Roles")} //todo translate
        loading={compositeRolesDataLoading || userRolesLoading}
        filterBy="displayName"
        filter={true}
      />
    </div>
  );
};
