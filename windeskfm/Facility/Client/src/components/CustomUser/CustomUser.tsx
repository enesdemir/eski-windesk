import { useEffect, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import { Node } from "../../interfaces/node";
import UserService from "../../services/users";
import { ProgressSpinner } from "primereact/progressspinner";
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
  required?: string;
}

const CustomUser = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  setSelectedUser,
  required,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [userData, setUserData] = useState<Node[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const loadLazyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null); // Updated type
  const items = useRef(Array.from({ length: 100000 }));
  const lastLoadedIndex = useRef<number>(0);

  useEffect(() => {
    getUser();
  }, [data]);

  const getUser = async () => {
    setLoading(true);
    await UserService.findAllUsers({ page: 1, limit: 10000 }).then((res) => {
      let responseData = res.data.users;

      setUserData(responseData);

      let hasUser = responseData.some((item: any) => item.id === data);
      setLoading(false);
      // If the selected person is not on the displayed page, add the selected person to the list
      if (hasUser === false && data !== undefined && data !== "") {
        setLoading(true);
        UserService.userInfo(data)
          .then((res2) => {
            let temp = res2.data.users;
            setUserData((prev: any) => [...prev, temp]);
            setLoading(false);
          })
          .catch((err) => {
            toast?.current?.show({
              severity: "error",
              summary: t("Error"),
              detail: err.response ? err.response.data.message : err.message,
              life: 3000,
            });
            console.error(err);
            setLoading(false);
          });
      }
    });
  };

  const handleKeyDownContact = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      setLoading(true);
      UserService.findSearchUsers({
        page: 1,
        limit: 100,
        orderBy: "ASC",
        orderByColumn: "username",
        searchColumn: "username",
        searchString: _searchKey,
      })
        .then((response) => {
          setUserData(response.data.users);
          _searchKey = "";
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  };

  const handleChangeContact = (e: any) => {
    if (e.target.value === "") {
      getUser();
    }
  };

  const filterTemplate = (event: any, options: any) => {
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
  const onLazyLoad = (event: { first: number; last: number }) => {
    const { first, last } = event;
    console.log(first, last);
    // Only start lazy loading after 50 items have been viewed
    if (first > 50 || last > 50) {
      if (lastLoadedIndex.current >= last) {
        return; // No need to load more if we have already loaded up to the 'last' index
      }
    }
    setLoading(true);

    if (loadLazyTimeout.current) {
      clearTimeout(loadLazyTimeout.current);
    }

    // Imitate delay of a backend call
    loadLazyTimeout.current = setTimeout(
      () => {
        const _items = [...items.current];

        for (let i = lastLoadedIndex.current + 1; i < last; i++) {
          _items[i] = { label: `Item #${i}`, value: i };
        }

        items.current = _items;
        lastLoadedIndex.current = last;
        setLoading(false);
      },
      Math.random() * 1000 + 250,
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
            className={required}
            value={field.value}
            options={userData}
            optionLabel="username"
            optionValue="id"
            onChange={(e) => {
              field.onChange(e.value);
              if (setSelectedUser !== undefined) {
                setSelectedUser(e.value);
              }
            }}
            filter
            filterTemplate={filterTemplate}
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={loading ? <SignumLoading /> : t("No Data Found")}
            //? Need to be work on it 
            // virtualScrollerOptions={{
            //   lazy: true,
            //   onLazyLoad: onLazyLoad,
            //   itemSize: 35,
            //   showLoader: true,
            //   loading: loading,
            //   delay: 250,
            // }}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomUser;
