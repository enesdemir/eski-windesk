import { yupResolver } from "@hookform/resolvers/yup";
import { Password } from "primereact/password";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import UsersService from "@/services/users";
import "./UserForm.css";

interface Params {
    editableId: string | undefined | null;
    handleFormClose?: () => void;
    handleFormSubmit?: () => void;
}

const UpdatePasswordForm = ({ editableId, handleFormClose, handleFormSubmit }: Params) => {
    const { toast } = useToast();
    const { t } = useTranslation(["common"]);
    // const [data, setData] = useState<AnnouncementsQuery["announcements"][0]>();
    const [data, setData] = useState<any>();
    const language = useAppSelector((state) => state.language.language);
    const isEdit = editableId === undefined || editableId === null ? false : true;
    const auth = useAppSelector((state) => state.auth);
    const [loading, setLoading] = useState(false);

    const schema = yup.object({
        password: yup
            .string()
            .required(t("This field is required"))
            .min(6, t("Password must be at least 6 characters"))
            .max(12, t("Password cannot be more than 12 characters")),

        confirmPassword: yup
            .string()
            .required(t("This field is required"))
            .oneOf([yup.ref("password"), null], t("Passwords must match"))
            .min(6, t("Password must be at least 6 characters"))
            .max(12, t("Password cannot be more than 12 characters")),
    });

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
        control,
        reset,
    } = useForm({
        defaultValues: {
            ...data,
        },
        resolver: yupResolver(schema),
    });

    useEffect(() => {
        reset({
            password: "",
            confirmPassword: "",
        });
    }, []);

    const onSubmit = async (data: any) => {
        let passwordData: any = {};
        passwordData = {
            password: data.password,
            re_password: data.confirmPassword,
        };

        setLoading(true);
        UsersService.updatePassword(editableId as string, passwordData)
            .then((res) => {
                handleFormClose && handleFormClose();
                setLoading(false);
                toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("Password Updated"),
                    life: 3000,
                });
            })
            .catch((err) => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                });
            });
    };

    return (
        <form id="ClientComponentForm">
            <SignumGeneralDialog
                title={t("Update Password")}
                show={true}
                handleFormClose={handleFormClose}
                dialogStyle={{ width: "30vw", minWidth: "30vw" }}
                handleSubmit={() => {
                    handleSubmit(onSubmit)();
                }}
                submitButtonLoading={loading}
            >
                <div className="grid">
                    <div className="col-12 lg:col-12">
                        <div className="grid formgrid p-fluid">
                            <div className="field col-12 md:col-12">
                                <h5
                                    className="text-sm font-medium line-height-1"
                                    style={{ marginBottom: "0.5em" }}
                                    id="ClientComponentFormNameTitle"
                                >
                                    {t("Password")}
                                </h5>

                                <Controller
                                    defaultValue={ ""}
                                    name="password"
                                    control={control}
                                    render={({ field }) => (
                                        <Password
                                            id="ClientComponentFormNameInputText"
                                            onChange={(e) => field.onChange(e.target.value)}
                                            autoComplete="off"
                                            style={{ width: "100%" }}
                                            toggleMask
                                            feedback={false}
                                            inputClassName="required"
                                        />
                                    )}
                                />
                                <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                                    {errors.password?.message}
                                </p>
                            </div>

                            <div className="field col-12 md:col-12">
                                <h5
                                    className="text-sm font-medium line-height-1"
                                    style={{ marginBottom: "0.5em" }}
                                    id="ClientComponentFormNameTitle"
                                >
                                    {t("Confirm Password")}
                                </h5>

                                <Controller
                                    defaultValue={data?.confirmPassword || ""}
                                    name="confirmPassword"
                                    control={control}
                                    render={({ field }) => (
                                        <Password
                                            className="required"
                                            id="ClientComponentFormNameInputText"
                                            onChange={(e) => field.onChange(e.target.value)}
                                            autoComplete="off"
                                            style={{ width: "100%" }}
                                            toggleMask
                                            feedback={false}
                                            inputClassName="required"
                                        />
                                    )}
                                />
                                <p style={{ color: "red" }} id="ClientComponentFormNameErrorMsg">
                                    {errors.confirmPassword?.message}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </SignumGeneralDialog>
        </form>
    );
};

export default UpdatePasswordForm;