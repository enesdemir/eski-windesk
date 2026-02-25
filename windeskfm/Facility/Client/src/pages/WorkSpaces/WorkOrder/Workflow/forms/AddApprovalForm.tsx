import React, { useState, useEffect } from "react";
import { InputText } from "primereact/inputtext";
import { Chips } from "primereact/chips";
import { TabView, TabPanel } from 'primereact/tabview';
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import useToast from "../../../../../hooks/useToast";
import { MultiSelect } from "primereact/multiselect";
import { render } from "@testing-library/react";
import WorkflowService from "./../../../../../services/workflow"
import { ProgressSpinner } from "primereact/progressspinner";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";

interface Params {
    showApproval: boolean;
    setShowApproval: React.Dispatch<React.SetStateAction<boolean>>;
}
export const AddApprovalForm = ({
    showApproval,
    setShowApproval
}: Params) => {

    const { toast } = useToast()
    const { t } = useTranslation(["common"]);
    const [lazyParams, setLazyParams] = useState({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {
        }
    });


    return (
        <Dialog
            header={t("Add Approval")}
            visible={ showApproval}
            style={{ width: "40%" }}
            // footer={renderFooterAdd}
            onHide={() => {
                setShowApproval(false);
        
            }}

        >
            {/* <form
                onSubmit={handleSubmit(onSubmit)}
            >
                <div className="formgrid grid">

                </div>

            </form> */}

        </Dialog>

    )
}
