import { useEffect, useRef, useState, useCallback } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller, Control, FieldValues, FieldErrors, UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { SignumLoading } from "../SignumComponents";
import { useGetUsersByIdLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { FilterType } from "@/Enums/Common/common.enum";
import { GetUsersByIdQuery } from "@/graphql/types/user.generalTypes";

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
}

interface UserOption {
  username: string;
  referenceId: string;
  firstName?: string;
  lastName?: string;
  displayName: string;
}

const CustomUserGraphql = ({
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
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [options, setOptions] = useState<UserOption[]>([]);
  const [pagination, setPagination] = useState({
    limit: 20,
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
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const DEBOUNCE_DELAY = 500; // 500ms debounce delay
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const [getUsers, { data: users, loading, error: usersError }] = useGetUsersByIdLazyQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        AND: [
          {
            OR: [
              { username_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { firstName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { lastName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { email_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
            ],
          },
          {
            OR: [
              {
                isSystemUser: false
              },
              {
                isSystemUser: null
              }
            ]
          }
        ],
        referenceId: referenceId,
      },
      parentOfUsersAggregateWhere2: {
        isDeleted: false,
        AND: [
          {
            OR: [
              { username_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { firstName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { lastName_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
              { email_MATCHES: `(?i).*${escapeRegExp(pagination.filters.searchValue)}.*` },
            ],
          },
          {
            OR: [
              {
                isSystemUser: false
              },
              {
                isSystemUser: null
              }
            ]
          }
        ],
      },
      options: {
        limit: pagination.limit,
        offset: pagination.offset,
      },
    },
    onCompleted: (data: GetUsersByIdQuery) => {
      if (data && data.users) {
        const newOptions = data.users[0].parentOfUsers.map((user) => ({
          username: user?.username,
          referenceId: user?.referenceId,
          firstName: user?.firstName,
          lastName: user?.lastName,
          displayName: `${user?.firstName || ''} ${user?.lastName || ''} (${user?.username || ''})`.trim()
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
    getUsers();
  }, [pagination]);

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
        limit: 20,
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

  // Debounced search function
  const debouncedSearch = useCallback((searchValue: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      setOptions([]);
      setPagination((prevPagination) => ({
        ...prevPagination,
        filters: {
          ...prevPagination.filters,
          searchValue: searchValue,
        },
        offset: 0,
      }));
    }, DEBOUNCE_DELAY);
  }, []);

  const handleKeyDownContact = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      // Clear debounce timer and execute immediately
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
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
    const value = e.target.value;
    debouncedSearch(value);
  };

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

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

export default CustomUserGraphql;
