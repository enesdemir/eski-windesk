import React, { useRef, useState } from 'react';
import { FileUpload } from 'primereact/fileupload';
import { ProgressSpinner } from 'primereact/progressspinner';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import env from '@env'

import { useAppSelector } from "../../../../app/hook";
import useToast from '../../../../hooks/useToast';

const AssetClassificationFileImportWithoutCode: React.FC = () => {
    const { toast } = useToast()
    const refUpload = useRef<any>(null);
    const auth = useAppSelector((state) => state.auth);
    const [token, setToken] = useState(auth.auth.token);
    const [spinner, setSpinner] = useState(false);
    const { t } = useTranslation(["common"]);
    const history = useNavigate();

    function backToClassification() {
        history('/asset-classifications');
    }

    const uploadCSV = (e: any) => {
        const file = e.files[0];
        const url: any = env.VITE_API_ASSET + 'classification/addAClassificationFromExcel';
        const formData = new FormData();

        formData.append('file', file);
        formData.append('fileName', file.name);
        const config = {
            headers: {
                'content-type': 'multipart/form-data', Authorization: "Bearer " + token,
            },
        };
        setSpinner(true);
        axios.post(url, formData, config).then((response) => {
            setSpinner(false);
            toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("File uploaded"),
                life: 3000
            });
            backToClassification();
        })
            .catch(err => {
                toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000
                });
                setSpinner(false);
            })

        refUpload.current.clear();
    }
    return (
        <>
            <div className="card">
                {spinner ? (
                    <ProgressSpinner />
                )
                    : (
                        <>
                            <h5>{t("Classification File Import Without Code")}</h5>
                            <p className="mt-6">
                                <Link
                                    to="/documents/classification-without-code.xlsx"
                                    target="_blank"
                                    download>{t("Download to see a sample classification file")}
                                </Link>
                            </p>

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
                            />
                        </>
                    )}
            </div>
        </>
    )
};

export default AssetClassificationFileImportWithoutCode;