import React, { useRef, useState } from 'react';
import { FileUpload } from 'primereact/fileupload';
import { ProgressSpinner } from 'primereact/progressspinner';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import env from '@env'

import { useAppSelector } from "../../../app/hook";
import useToast from '../../../hooks/useToast';

interface Params {
    selectedNodeKey: string;
    setSpaceImportDia: React.Dispatch<React.SetStateAction<boolean>>;
    getFacilityStructure: () => void;
}

const SpaceFileImport = ({ selectedNodeKey, setSpaceImportDia, getFacilityStructure }: Params) => {
    const { toast } = useToast()
    const refUpload = useRef<any>(null);
    const auth = useAppSelector((state) => state.auth);
    const [token, setToken] = useState(auth.auth.token);
    const [spinner, setSpinner] = useState(false);
    const { t } = useTranslation(["common"]);

    const uploadCSV = async (e: any) => {
        const file = e.files[0];
        const url = env.VITE_API_FACILITY + 'structure/excel/import/addSpaceswithCobie';
        const formData = new FormData();

        formData.append('file', file);
        formData.append('fileName', file.name);
        formData.append('buildingKey', selectedNodeKey)
        const config = {
            headers: {
                'content-type': 'multipart/form-data', Authorization: "Bearer " + token,
            },
        };
        setSpinner(true);
        await axios.post(url, formData, config).then((response) => {
            setSpinner(false);
            toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("File uploaded"),
                life: 3000
            });
            setSpaceImportDia(false);
            getFacilityStructure();
        })
            .catch(err => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err?.response ? err?.response?.data?.message : err?.message,
                    life: 3000
                });
                setSpaceImportDia(false);
                getFacilityStructure();
            })

        refUpload?.current?.clear();

    }
    return (
        <>

            <div className="card" id='SelectFileBox'>
                {
                    spinner ? (
                        <ProgressSpinner />
                    ) : (
                        <FileUpload
                            id='UploadFile'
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
                        />
                    )
                }
            </div>
        </>
    )
};

export default SpaceFileImport;