import { SignumGeneralDialog } from "@/components/SignumComponents/SignumGeneralDialog";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { InputText } from "primereact/inputtext";
import { yupResolver } from "@hookform/resolvers/yup";
import React, { useEffect, useState, useRef } from "react";

import { UserSerachListTable } from "./UserSerachListTable";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useLazyParams } from "@/hooks/useLazyParams";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  selectedUser: any;
  setSelectedUser: React.Dispatch<React.SetStateAction<any>>;
  handleCloseUserSearchDialog: () => void;
}

export default function UserSearchDialog({
  show,
  setShow,
  selectedUser,
  setSelectedUser,
  handleCloseUserSearchDialog,
}: Params) {
  const { t } = useTranslation();
  const auth = useAppSelector((state) => state.auth);
  const { lazyParams, setLazyParams } = useLazyParams();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [userSearchsResults, setUserSearchsResults] = useState<any>({
    data: [],
    totalCount: 0,
  });

  const pidInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (show && pidInputRef.current) {
      setTimeout(() => {
        pidInputRef.current && pidInputRef.current.focus();
      }, 0);
    }
  }, [show]);

  const schema = yup.object({
    username: yup.string().max(70, t("This field accepts max 70 characters")),
    firstName: yup.string().max(70, t("This field accepts max 70 characters")),
    lastName: yup.string().max(70, t("This field accepts max 70 characters")),
    email: yup.string().email(t("This field must be a valid email")).max(70, t("This field accepts max 70 characters")),
  });

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
    control,
    reset,
  } = useForm({
    defaultValues: {
      username: "",
      firstName: "",
      lastName: "",
      email: "",
    },
    resolver: yupResolver(schema),
  });

  const [
    getUserSearchResult,
    { loading: userSearchLoading, error: userSearchError, refetch: refetchUserSearchResult },
  ] = useGetUsersWithoutWorkspacesByIdLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: auth.auth.id,
        isSystemUser: false,
      },
      parentOfUsersAggregateWhere2: {
        isDeleted: false,
        referenceId: auth.auth.id,
        isSystemUser: false,
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            username: lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
          },
        ],
      },
    },
  });

  useEffect(() => {
    handleUserSearch(getValues());
  }, [lazyParams]);

  const mappedUserSearchResults = (usersData: any) => {
    const mappedUsers = usersData?.users?.[0]?.parentOfUsers?.map((user: any) => {
      return {
        firstName: user?.firstName || "",
        lastName: user?.lastName || "",
        username: user?.username || "",
        referenceId: user?.referenceId || "",
        email: user?.email || "",
        company: user?.company || "",
        image: user?.image || [],
        phone: user?.phone || "",
        department: user?.department || "",
        jobTitle: user?.jobTitle || "",
      };
    });

    const mappedUsersCount = usersData?.users?.[0]?.parentOfUsersAggregate?.count || 0;

    return {
      data: mappedUsers,
      totalCount: mappedUsersCount,
    };
  };

  // const memoizedMappedUserSearchResults = useMemo(() => userSearchsResults ? mappedUserSearchResults(userSearchsResults) : null, [userSearchsResults]);

  const onSubmit = (data: any) => {
    handleUserSearch(data);
  };

  const handleUserSearch = (data: any) => {
    getUserSearchResult({
      variables: {
        where: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
        parentOfUsersWhere2: {
          isDeleted: false,
          isSystemUser: false,
          ...(data?.firstName && { [`firstName_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.firstName)}.*` }),
          ...(data?.lastName && { [`lastName_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.lastName)}.*` }),
          ...(data?.username && { [`username_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.username)}.*` }),
        },
        parentOfUsersAggregateWhere2: {
          isDeleted: false,
          isSystemUser: false,
          ...(data?.firstName && { [`firstName_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.firstName)}.*` }),
          ...(data?.lastName && { [`lastName_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.lastName)}.*` }),
          ...(data?.username && { [`username_${FilterType.Matches}`]: `(?i).*${escapeRegExp(data.username)}.*` }),
        },
        options: {
          limit: lazyParams.rows,
          offset: lazyParams.first,
          sort: [
            {
              username: lazyParams.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
            },
          ],
        },
      },
    }).then((res) => {
      setUserSearchsResults({
        data: mappedUserSearchResults(res.data)?.data || [],
        totalCount: mappedUserSearchResults(res.data)?.totalCount || 0,
      });
    });
  };

  const handleResetFilter = () => {
    reset();
    setValue("firstName", "");
    setValue("lastName", "");
    setValue("username", "");
    handleUserSearch(getValues());
    // setUserSearchsResults({
    //   data: [],
    //   totalCount: 0,
    // });
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSubmit(onSubmit)();
    }
  };

  const handleSelectedUser = () => {
    setSelectedUser(selectedUser);
  };

  return (
    <SignumGeneralDialog
      show={show}
      setShow={setShow}
      title="Kullanıcı Ara"
      handleSearch={handleSubmit(onSubmit)}
      // handleSubmit={handleSelectedUser}
      handleResetFilter={handleResetFilter}
      submitButtonLoading={userSearchLoading}
      dialogStyle={{ width: "70vw" }}
    >
      <div className="grid">
        <div className="field col-4">
          <h6 className="font-medium line-height-1" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {"PID"}
          </h6>
          <Controller
            name="username"
            control={control}
            render={({ field }) => (
              <InputText
                id="ClientComponentFormNameInputText"
                autoComplete="off"
                style={{ width: "100%" }}
                onKeyDown={handleKeyDown}
                {...field}
                ref={(elemet) => {
                  field.ref(elemet);
                  (pidInputRef as any).current = elemet;
                }}
              />
            )}
          />
          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
            {errors.username?.message}
          </p>
        </div>
        <div className="field col-4">
          <h6
            className=" font-medium line-height-1"
            style={{ marginBottom: "0.5em" }}
            id="ClientComponentFormNameTitle"
          >
            {t("First Name")}
          </h6>
          <InputText
            {...register("firstName")}
            id="ClientComponentFormNameInputText"
            autoComplete="off"
            style={{ width: "100%" }}
            onKeyDown={handleKeyDown}
          />
          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
            {errors.firstName?.message}
          </p>
        </div>

        <div className="field col-4">
          <h6 className="font-medium line-height-1" style={{ marginBottom: "0.5em" }} id="ClientComponentFormNameTitle">
            {t("Last Name")}
          </h6>
          <InputText
            id="ClientComponentFormNameInputText"
            autoComplete="off"
            style={{ width: "100%" }}
            onKeyDown={handleKeyDown}
            {...register("lastName")}
          />
          <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
            {errors.lastName?.message}
          </p>
        </div>
      </div>

      <UserSerachListTable
        userSearchResults={userSearchsResults || []}
        userSearchLoading={userSearchLoading}
        lazyParams={lazyParams}
        setLazyParams={setLazyParams}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        handleCloseUserSearchDialog={handleCloseUserSearchDialog}
      />
    </SignumGeneralDialog>
  );
}
