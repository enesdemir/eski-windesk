import React, { useEffect, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import UserService from "../../services/users";
import { useAppSelector } from "../../app/hook";
import useToast from "../../hooks/useToast";


interface Node {
    name: string;
    path: string;
    id: ""
}

interface Params {
    fieldLabel: string;
    name: string;
    placeholder: string;
    control: any;
    errors: any;
    data: any;
    setCreatedByNodeId?: React.Dispatch<React.SetStateAction<string>>;
    className?: string;
    isTypeExtended?: boolean;
    isDisabled?: boolean;
}

const CustomGroupData = ({
    fieldLabel,
    name,
    placeholder,
    control,
    errors,
    data,
    setCreatedByNodeId,
    className,
    isTypeExtended,
    isDisabled
}: Params) => {

    const auth = useAppSelector((state) => state.auth);
    const [realm, setRealm] = useState(auth.auth.realm);
    const { toast } = useToast();
    const { t } = useTranslation(["common"]);
    const [loading, setLoading] = useState(false);
    const [loadingCount, setLoadingCount] = useState(false);
    const [groupsData, setGroupsData] = useState<Node[]> ([]);
    const [groupCounts, setGroupCounts] = useState(0);
    const [lazyParams, setLazyParams] = useState({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {
        }
    });


    useEffect(() => {
        console.log("groups data:", groupsData);
    },[groupsData])

   
    const getGroups = async () => {

        setLoading(true);
        setLoadingCount(true);
        UserService.findAllGroups({
            page: lazyParams.page + 1,
            limit: lazyParams.rows,
            orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
        })
            .then((response) => {
                // setGroupsData(response.data.groups);
                // setGroupCounts(response.data.totalCount);
                // setLoading(false);
                // setLoadingCount(false);

                let temp = response.data.groups.map((group: any) => ({
                    name: group.name,
                    path: group.path,
                    id: group.id
                })
                );
                console.log("temp:", response.data.groups)
                setGroupsData(temp);
            })
            .catch((err) => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                });
                setLoading(false);
            });
    };

    useEffect(() => {
        getGroups();
    }, []);


    const handleSearch = async (e: any) => {
        if (e.key === "Enter") {
            e.preventDefault()
            let _searchKey = await e.target.value;
            UserService.findSearchGroups({
                page: lazyParams.page + 1,
                limit: lazyParams.rows,
                orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
                orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
                searchColumn: "search",
                searchString: _searchKey
            })
                .then((response) => {
                    setGroupsData(response.data.groups.map((child: any) => ({
                        name: child.name,
                        path: child.path,
                        id: child.id
                    })
                    ));

                    _searchKey = "";
                })
                .catch((err) => {
                    toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 2000,
                    });
                });
        }
    }

    const handleChangeGroup = (e: any) => {
        if (e.target.value === "") {
            getGroups();
        }
    }

    const filterTemplate = (event: any, options: any) => {

        return (
            <span className="p-input-icon-left" style={{ width: "100%" }}>
                <i className="pi pi-search" />
                <InputText style={{ width: "100%" }} onKeyDown={handleSearch} onChange={handleChangeGroup} placeholder={t("Search")} />
            </span>
        )
    }

    return (
        <>

            <h5 className={className} style={{ marginBottom: "0.5em" }}>{t(fieldLabel)}</h5>
            <Controller
                defaultValue={+data || ""}
                name={name}
                control={control}
                render={({ field }) => (
                    <Dropdown
                        value={isTypeExtended ? +data : field.value}
                        options={groupsData}
                        optionLabel="name"
                        optionValue="id"
                        onChange={(e) => {
                            field.onChange(e.value);
                            setCreatedByNodeId && setCreatedByNodeId(e.value);
                        }}
                        filter
                        filterTemplate={filterTemplate}
                        placeholder={placeholder}
                        style={{ width: "100%" }}
                        disabled={isDisabled ? isDisabled : false}
                        emptyMessage={t("No Data Found")}
                    />
                )}
            />
            <p style={{ color: "red" }}>{errors[name]?.message}</p>

        </>
    );
};

export default CustomGroupData;

{/* <div className="field col-12 md:col-3">
    <CustomGroupData
        fieldLabel="ASDASD"
        name="manufacturer"
        placeholder="Select asdadasd"
        control={control}
        errors={errors}
        data={data?.manufacturer}
        className="required"
    />
</div> */}
