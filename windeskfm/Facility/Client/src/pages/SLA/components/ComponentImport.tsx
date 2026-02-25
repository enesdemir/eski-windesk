import React, { useEffect, useRef, useState } from 'react';
import { FileUpload } from 'primereact/fileupload';
import { ProgressSpinner } from 'primereact/progressspinner';
import axios from 'axios';
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../../../app/hook";
import useToast from '../../../hooks/useToast';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import env from '@env'

interface Params {
    importDia: boolean;
    setImportDia: React.Dispatch<React.SetStateAction<boolean>>;
    setSelectedBuildings: React.Dispatch<React.SetStateAction<any>>
    selectedBuildings: any;
    getComponents: () => void;
    buildings: any;
}
export const ComponentImport = ({ setImportDia, importDia, setSelectedBuildings, selectedBuildings, getComponents, buildings }: Params) => {
    const { toast } = useToast()
    const refUpload = useRef<any>(null);
    const auth = useAppSelector((state) => state.auth);
    const [token, setToken] = useState(auth.auth.token);
    const [spinner, setSpinner] = useState(false);
    const { t } = useTranslation(["common"]);

    const uploadCSV = (e: any) => {
        if (selectedBuildings) {
            const file = e.files[0];
            const url = env.VITE_API_ASSET + 'component/importWithExcel';
            const formData = new FormData();
            formData.append('file', file);
            formData.append('fileName', file.name);
            formData.append('buildingKey', selectedBuildings.key)
            const config = {
                headers: {
                    'content-type': 'multipart/form-data', Authorization: "Bearer " + token,
                },
            };
            setSpinner(true);
            console.log("URL:", url);
            console.log("FORM DATA", formData);
            console.log("CONFIG", config)
            axios.post(url, formData, config).then((response) => {
                setSpinner(false);
                toast?.current?.show({
                    severity: "success",
                    summary: t("Successful"),
                    detail: t("File uploaded"),
                    life: 3000
                });
                setImportDia(false);
                getComponents();
            })
                .catch(err => {
                    toast?.current?.show({
                        severity: "error",
                        summary: t("Error"),
                        detail: err.response ? err.response.data.message : err.message,
                        life: 3000
                    });
                    setImportDia(false);
                    getComponents();
                })

            refUpload.current.clear();
        } else {
            toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: t("Please select building"),
                life: 3000
            });
        }


    }
    return (
        <>

            <Dialog
                id='ImportComponentDialog'
                header={t("Import Component")}
                visible={importDia}
                style={{ width: "40vw" }}
                onHide={() => {
                    setImportDia(false);
                    setSelectedBuildings("");
                }}
            >
                <div id="SelectBuildingsBox">
                    <h5 id="SelectBuildingsTitle">{t("Select Buildings")}</h5>
                    <Dropdown
                        id="SelectBuildingsDropdown"
                        filter
                        value={selectedBuildings}
                        options={buildings}
                        optionLabel="name"
                        onChange={(e) => {
                            setSelectedBuildings(e.value)
                        }}
                        placeholder=""
                        style={{ width: "100%" }}
                        emptyMessage={t("No Data Found")}
                    />
                </div>
                <br />
                <div className="card" id="SelectFileBox">
                    {spinner ? (
                        <ProgressSpinner />
                    )
                        : (
                            <FileUpload
                                name="upfile[]"
                                accept="csv/*"
                                maxFileSize={10000000}
                                chooseLabel={t("Select File")}
                                uploadLabel={t("Upload")}
                                cancelLabel={t("Cancel")}
                                customUpload={true}
                                uploadHandler={uploadCSV}
                                ref={refUpload}
                                invalidFileSizeMessageSummary={""}
                                invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
                            />)}
                </div>
            </Dialog>
        </>
    )
};
