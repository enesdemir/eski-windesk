import React, { useEffect, useState } from 'react'
import useToast from "../../../hooks/useToast";
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import { t } from 'i18next';
import BlockService from "../../../services/block";

interface Params {
    setAllMaterialsList: React.Dispatch<React.SetStateAction<any>>;
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    setSelectedQueryType: React.Dispatch<React.SetStateAction<boolean>>;
    setSelectedQueryMaterial: React.Dispatch<React.SetStateAction<boolean>>;
    selectedQueryType: string
}

export const QueryForm = React.forwardRef((
    {
        setAllMaterialsList,
        loading,
        setLoading,
        selectedQueryType,
        setSelectedQueryType,
        setSelectedQueryMaterial

    }: Params,
    ref: React.Ref<any>,
) => {
    const [lazyParams, setLazyParams] = useState({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {
        }
    });
    const { toast } = useToast()
    // const [types, setTypes] = useState<any>([]);
    const [selectedType, setSelectedType] = useState<any>([]);
    const [selectedSuperSet, setSelectedSuperSet] = useState<any>([]);
    const [sparesResponse, setSparesResponse] = useState<any>([]);
    const [componentsResponse, setComponentsResponse] = useState<any>([]);
    const [resourcesResponse, setResourcesResponse] = useState<any>([]);
    const [queryLOading, setQueryLoading] = useState<boolean>(false);

    const [formData, setFormData] = useState<any>();

    const schema = yup.object({
        name: yup.string().required("Name is required"),

    })

    const { register, handleSubmit, formState: { errors }, control } = useForm({
        defaultValues: {
            ...formData
        },
        resolver: yupResolver(schema)
    });


    const handleAdd = async (newGroup: { name: any }) => {
        // await WorkspaceGroupsService.createGroupForWorkSpace(selectedWorkspaceId, newGroup)
        //     .then(async (response) => {

        //         toast?.current?.show({
        //             severity: "success",
        //             summary: t("Successful"),
        //             detail: `${t("Group")} "` + newGroup?.name + `" ${t("created successfully")}`,
        //             life: 3000,
        //         });

        //         setValue("name", "");
        //         setValue("roles", "");

        //         if (selectedRoles) {

        //             let newRoles = {
        //                 roles:
        //                     selectedRoles.map(selectIdAndName)
        //             }

        //             await WorkspaceGroupsService.roleAssignGroup(response?.data?.id, newRoles)
        //                 .then(async (roleResponse) => {
        //                     getGroups();
        //                 })
        //                 .catch((error) => {
        //                     toast?.current?.show({
        //                         severity: "error",
        //                         summary: t("Error"),
        //                         detail: error.response ? error.response.data.message : error.message,
        //                         life: 2000,
        //                     });
        //                 });
        //             setNewGroupName("");
        //             setSelectedRoles("");
        //         } else {
        //             getGroups();

        //         }

        //     }
        //     )
        //     .catch((error) => {
        //         toast?.current?.show({
        //             severity: "error",
        //             summary: t("Error"),
        //             detail: error.response ? error.response.data.message : error.message,
        //             life: 2000,
        //         });
        //     });
    }

    const onSubmit = (data: any) => {
        let newGroup = {
            name: data?.name
        }
        handleAdd(newGroup);
        setLazyParams({
            first: 0,
            rows: 10,
            page: 0,
            sortField: null || undefined,
            sortOrder: 1,
            filters: {
            }
        })
    };

    const superSets = [
        { label: t("Spare"), value: 'Spare' },
        { label: t("Resource"), value: 'Resource' },
        { label: t("Component"), value: 'Component' }
    ]

    useEffect(() => {
        superSets.map((superSet) => {
            getTypes(superSet.value);
        })

    }, [])



    const getTypes = async (superSet: string) => {
        setQueryLoading(true);
        await BlockService.getTypes(superSet,
            {
                page: lazyParams.page + 1,
                limit: lazyParams.rows,
                orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
                orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"]
            }

        )
            .then((response) => {
                // setTypes(response?.data?.children);

                if (superSet === "Spare") {
                    setSparesResponse(response?.data?.children);
                } else if (superSet === "Resource") {
                    setResourcesResponse(response?.data?.children);
                } else if (superSet === "Component") {
                    setComponentsResponse(response?.data?.children);
                } else {
                    return;
                }

                setQueryLoading(false);
            })
            .catch((err) => {
                setQueryLoading(false);

                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                });
            })

    }

    const handleQuery = () => {
        setLoading(true);
        BlockService.getQueryResult(selectedType)
            .then((response) => {
                setSelectedQueryType(selectedSuperSet)
                const types = selectedSuperSet === "Spare" ? sparesResponse : selectedSuperSet === "Resource" ? resourcesResponse : selectedSuperSet === "Component" ? componentsResponse : []
                const selectedMaterail = types.find((material: any) => material.type_code === selectedType)


                setSelectedQueryMaterial(selectedMaterail.id);

                setAllMaterialsList(response?.data?.EtStok);
                setLoading(false);
            })
            .catch((err) => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                });
                setAllMaterialsList([]);
                setLoading(false);
            })
    }

    return (
        < div
            // style={{
            //     backgroundColor: "#f8f9fa",
            //     border: "1px solid #dee2e6",
            //     borderRadius: "4px",
            // }}
            className="field col-12 md:col-12"
        >
            <form
                onSubmit={handleSubmit(onSubmit)}
                style={{ width: "100%", overflow: "auto" }}
            >
                <p >{t("Query by Super Set")}</p>
                <div style={{ display: 'flex' }}>
                    <div className="field" style={{ width: '100%' }}>
                        {/* <h5 className="required" style={{ marginBottom: "0.5em" }}>{t("Request Type")}</h5> */}
                        <Controller

                            defaultValue={""}
                            // name="orderType"
                            control={control}
                            {...register("orderType")}
                            render={({ field }) => (
                                <Dropdown
                                    value={field.value || ""}
                                    onChange={(e) => {
                                        field.onChange(e.value)
                                        // getTypes(e.value)
                                        setSelectedSuperSet(e.value);
                                    }}

                                    options={superSets}
                                    style={{ width: '100%' }}
                                    placeholder={t("Select Super Set")}
                                    emptyMessage={t("No Data Found")}
                                />
                            )}
                        />

                        <p style={{ color: "red" }}>{errors.orderType?.message}</p>

                    </div>
                    <div className="field" style={{ width: '100%' }}>
                        <Controller

                            defaultValue={[]}
                            {...register("types")}
                            name="types"
                            control={control}
                            render={({ field }) => (
                                <Dropdown
                                    value={selectedType}
                                    options={selectedSuperSet === "Spare" ? sparesResponse : selectedSuperSet === "Resource" ? resourcesResponse : selectedSuperSet === "Component" ? componentsResponse : []}
                                    optionLabel="type_name" //todo add another field to the optionLabel
                                    optionValue="type_code"
                                    onChange={(e) => {
                                        field.onChange(e.value)
                                        setSelectedType(e.value)
                                    }}
                                    placeholder={queryLOading ? t("Loading...") : t("Select Type")}
                                    style={{ width: "100%" }}
                                    emptyMessage={t("No Data Found")}
                                />

                            )}
                        />
                        <p style={{ color: "red" }}>{errors.types?.message}</p>
                    </div>



                    <div >

                        <Button
                            type="submit"
                            value="Submit"
                            icon="pi pi-check"
                            label={t("Query")}
                            className="p-button-sm"
                            style={{ marginLeft: "1rem" }}
                            onClick={handleQuery}
                            disabled={selectedSuperSet === "" || selectedType.length === 0 ? true : false}

                        />
                    </div>

                </div>
            </form>
        </div>
    )
}
)