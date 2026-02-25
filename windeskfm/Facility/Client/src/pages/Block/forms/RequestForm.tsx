import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import useToast from "../../../hooks/useToast";
import { Dropdown } from "primereact/dropdown";
import BlockService from "../../../services/block";

interface Params {
    submitted: boolean;
    setSubmitted: any;
    showRequestForm: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    getRequests: () => void;
    setShowRequestForm: React.Dispatch<React.SetStateAction<boolean>>;
    isUpdate: boolean;
    setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
    selectedNode: any;
}

export const RequestForm = ({
    submitted,
    setSubmitted,
    selectedNode,
    showRequestForm,
    getRequests,
    setShowRequestForm,
    isUpdate,
    setIsUpdate,
    setLoading
}: Params) => {

    const { toast } = useToast()
    const { t } = useTranslation(["common"]);
    const [data, setData] = useState<any>();


    const schema = yup.object({
        orderType: yup.string().required(t("This area is required")),
    });

    const { register, handleSubmit, reset, setValue, formState: { errors }, control } = useForm({
        defaultValues: {
            ...data
        },
        resolver: yupResolver(schema)
    });

    const orderTypes = [
        t("Project"),
        t("Company Usage"),
        t("Other"),
        t("Urgent")
    ]


    useEffect(() => {
        if (submitted) {
            handleSubmit(onSubmit)();
        }
        setSubmitted(false);

    }, [submitted]);

    useEffect(() => {
        data && Object.keys(data).forEach(function (key, index) {
            setValue(key, data[key]);
        })

    }, [data])


    useEffect(() => {
        if (isUpdate) {
            // getNodeInfoForUpdate(selectedNodeId);
        }
        setIsUpdate(false);


        //?-----------------------------------------
        selectedNode && Object.keys(selectedNode).forEach(function (key, index) {
            setValue(key, selectedNode[key]);

        })

        //?-----------------------------------------


    }, [isUpdate]);


    const onSubmit = (data: any) => {
        setLoading(true);
        if (showRequestForm) {
            BlockService.createRequest(data)
                .then(async (res) => {
                    toast?.current?.show({
                        severity: "success",
                        summary: t("Successful"),
                        detail: t("Request created successfully"),
                        life: 3000,
                    });

                    getRequests();
                    setLoading(false);
                    reset({
                        "orderType": "",
                        "description": ""
                    });

                })
                .catch((err) => {
                    toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 3000,
                    });
                    setLoading(false);
                    reset({
                        "orderType": "",
                        "description": ""
                    });

                });

            setShowRequestForm(false);
        }

    };

    const renderFooterNewRequest = () => {
        return (
            <div>
                <Button
                    label={t("Cancel")}
                    icon="pi pi-times"
                    onClick={() => {
                        setShowRequestForm(false);
                    }}
                    className="p-button-text"
                />
                <Button
                    label={t("Save")}
                    icon="pi pi-check"
                    onClick={() => setSubmitted(true)}
                    autoFocus
                />
            </div>
        );
    };

    // if (editDia && !data) {
    //     return (
    //         <div className="form-spinner">
    //             <ProgressSpinner />
    //         </div>
    //     )
    // }




    return (
        <form>
            <Dialog
                header={t("Material Request Form")}
                visible={showRequestForm}
                style={{ width: "50%" }}
                footer={renderFooterNewRequest}
                onHide={() => {
                    setShowRequestForm(false);
                    reset({
                        "orderType": "",
                        "description": ""
                    });
                }}
                blockScroll
            >


                <div className="field">


                    <div className="field" style={{ width: '100%' }}>
                        <h5 style={{ marginBottom: "0.5em" }}>{t("Request Type")}</h5>
                        <Controller

                            defaultValue={data?.orderType || ""}
                            name="orderType"
                            control={control}
                            render={({ field }) => (
                                <Dropdown
                                    value={field.value || ""}
                                    className="required"
                                    onChange={(e) => {
                                        field.onChange(e.value)
                                    }}
                                    options={orderTypes}
                                    optionLabel=""
                                    style={{ width: '100%' }}
                                    placeholder={t("Select from list")}
                                    emptyMessage={t("No Data Found")}
                                />
                            )}
                        />

                        <p style={{ color: "red" }}>{errors.orderType?.message}</p>

                    </div>


                    <div className="field" style={{ width: '100%' }}>
                        <h5 style={{ marginBottom: "0.5em" }}>{t("Description")}</h5>
                        <InputText
                            autoComplete="off"
                            {...register("description")}
                            style={{ width: '100%' }}
                            defaultValue={data?.description || ""}
                        />
                        <p style={{ color: "red" }}>{errors.description?.message}</p>
                    </div>
                </div>


            </Dialog>
        </form>
    );
};
