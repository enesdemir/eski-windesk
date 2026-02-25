import { useEffect, useMemo, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller, Control, FieldValues, FieldErrors, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { SignumLoading } from "../SignumComponents";
import { useGetMaintenancePlanningResponsibleUsersLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { GetMaintenancePlanningResponsibleUsersQuery } from "@/graphql/types/user.generalTypes";
import { useWorkSpacesUsersReferenceIDsQuery } from "@/graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import { WorkSpacesUsersReferenceIDsQuery } from "@/graphql/types/workorder.generalTypes";
import { uniqArray } from "@/utils/array.utils";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control?: Control<FieldValues>;
  errors?: FieldErrors<FieldValues>;
  setValue?: UseFormReturn["setValue"];
  selectedData?: string;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  workspaceId?: string;
}

interface UserOption {
  username: string;
  referenceId: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
}

const CustomWorkSpaceUserGraphql = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  setValue,
  selectedData,
  className,
  isDisabled,
  required,
  workspaceId,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [options, setOptions] = useState<UserOption[]>([]);
  const [pagination, setPagination] = useState({
    limit: 100,
    offset: 0,
    filters: {
      searchField: "username",
      searchValue: "",
      searchType: FilterType.Contains,
    },
  });
  const [referenceId, setReferenceId] = useState<string | undefined>(undefined);
  const auth = useAppSelector((state) => state.auth);
  const dropdownRef = useRef<Dropdown | null>(null);
  let totalUsers = useRef<number>(0);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const {
    data: wsUsers,
    loading: wsUsersLoading,
    error: wsUsersError,
    refetch: wsUsersRefetch,
  } = useWorkSpacesUsersReferenceIDsQuery({
    variables: {
      where: {
        id: workspaceId ? +workspaceId : 0,
        isDeleted: false,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const getReferenceIds = (wsUsers: WorkSpacesUsersReferenceIDsQuery) => {
    return wsUsers?.workSpaces?.flatMap((workspace) =>
      workspace?.hasMemberUsersConnection?.edges?.map((edge) => edge?.node?.referenceId),
    );
  };

  const wsUserReferenceIds = useMemo(
    () => uniqArray(getReferenceIds(wsUsers ?? ({} as WorkSpacesUsersReferenceIDsQuery))),
    [wsUsers],
  );

  const [getUsers, { data: users, loading, error: usersError }] = useGetMaintenancePlanningResponsibleUsersLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId_IN: wsUserReferenceIds,
        AND: [
          {
            OR: [
              { username_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { firstName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { lastName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
            ],
          },
          {
            OR: [
              {
                isSystemUser: false,
              },
              {
                isSystemUser: null,
              },
            ],
          },
        ],
      },
      parentOfUsersAggregateWhere2: {
        isDeleted: false,
        referenceId_IN: wsUserReferenceIds,
        AND: [
          {
            OR: [
              { username_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { firstName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { lastName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
            ],
          },
          {
            OR: [
              {
                isSystemUser: false,
              },
              {
                isSystemUser: null,
              },
            ],
          },
        ],
      },
      options: {
        limit: pagination.limit,
        offset: pagination.offset,
        sort: [{ firstName: SortDirection.Asc }, { username: SortDirection.Asc }],
      },
    },
    onCompleted: (data: GetMaintenancePlanningResponsibleUsersQuery) => {
      if (data && data.users) {
        const newOptions = data.users[0].parentOfUsers.map((user) => ({
          username: user?.username,
          referenceId: user?.referenceId,
          firstName: user?.firstName,
          lastName: user?.lastName,
          displayName: `${user?.firstName || ""} ${user?.lastName || ""} (${user?.username || ""})`.trim(),
        }));

        // Mevcut seçenekler içinde tekrar eden kullanıcıları filtreleyin
        setOptions((prevOptions) => {
          const updatedOptions = [...prevOptions];

          newOptions.forEach((newOption) => {
            if (!prevOptions.some((option) => option.referenceId === newOption.referenceId)) {
              updatedOptions.push(newOption);
            }
          });

          return updatedOptions;
        });

        totalUsers.current = data?.users?.[0]?.parentOfUsersAggregate?.count ?? 0;
      }
    },
  });

  useEffect(() => {
    if (wsUserReferenceIds?.length > 0) {
      getUsers();
    }
  }, [pagination, wsUserReferenceIds]);

  useEffect(() => {
    if (selectedData) {
      setReferenceId(selectedData);
      setValue && setValue(name, selectedData);
    }
  }, [selectedData]);

  const loadMore = () => {
    setPagination((prevPagination) => {
      if (prevPagination.offset + prevPagination.limit < totalUsers.current) {
        return {
          ...prevPagination,
          offset: prevPagination.offset + prevPagination.limit,
        };
      }
      return prevPagination;
    });
  };

  let scrollTimeout: NodeJS.Timeout | null = null;
  const handleScroll = (event: UIEvent) => {
    if (scrollTimeout) clearTimeout(scrollTimeout);

    scrollTimeout = setTimeout(() => {
      const { scrollTop, scrollHeight, clientHeight } = event.target as HTMLElement;

      if (scrollTop + clientHeight >= scrollHeight * 0.9) {
        loadMore();
      }
    }, 100);
  };

  const handleDropdownShow = () => {
    // Using document.querySelector to select the panel element
    const dropdownItemsWrapper = document.querySelector(".p-dropdown-items-wrapper");

    if (dropdownItemsWrapper) {
      dropdownItemsWrapper.addEventListener("scroll", handleScroll as EventListener);
    }

    if (pagination.filters.searchValue !== "" || selectedData !== undefined) {
      setPagination({
        limit: 100,
        offset: 0,
        filters: {
          searchField: "username",
          searchValue: "",
          searchType: FilterType.Contains,
        },
      });
      setReferenceId(undefined);
    }
  };

  const handleDropdownHide = () => {
    const dropdownItemsWrapper = document.querySelector(".p-dropdown-items-wrapper");
    if (dropdownItemsWrapper) {
      dropdownItemsWrapper.removeEventListener("scroll", handleScroll as EventListener);
    }
  };

  const handleKeyDownContact = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await (e.target as HTMLInputElement).value;
      setOptions([]);
      setPagination((prevPagination) => ({
        ...prevPagination,
        filters: {
          ...prevPagination.filters,
          searchValue: _searchKey,
        },
        offset: 0,
      }));
    }
  };

  const handleChangeContact = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === "") {
      setOptions([]);
      setPagination((prevPagination) => ({
        ...prevPagination,
        filters: {
          ...prevPagination.filters,
          searchValue: "",
        },
        offset: 0,
      }));
    }
  };

  const filterTemplate = () => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDownContact}
          onChange={handleChangeContact}
          placeholder={t("Search")}
        />
      </span>
    );
  };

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
            ref={dropdownRef}
            className={required}
            value={field.value}
            options={options}
            optionLabel="displayName"
            optionValue="referenceId"
            onShow={handleDropdownShow}
            onHide={handleDropdownHide}
            onChange={(e) => {
              field.onChange(e.value);
              if (selectedData !== undefined && e.value === undefined) {
                setValue && setValue(name, null);
              }
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={loading ? <SignumLoading /> : t("No Data Found")}
            showClear
          />
        )}
      />
      <p style={{ color: "red" }}>{errors && errors[name] && errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkSpaceUserGraphql;
