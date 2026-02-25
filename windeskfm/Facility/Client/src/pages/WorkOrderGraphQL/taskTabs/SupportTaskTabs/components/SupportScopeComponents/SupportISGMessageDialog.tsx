import { Divider } from "primereact/divider";
import React from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";


interface Params {
    message: any;
    showISGMessage: boolean;
    setShowISGMessage: React.Dispatch<React.SetStateAction<boolean>>;
    setIsISGmessageConfirmed: React.Dispatch<React.SetStateAction<boolean>>;
    isgAcceptedLoading: boolean;

}

export const ISGMessage = ({
    message,
    showISGMessage,
    setShowISGMessage,
    setIsISGmessageConfirmed,
    isgAcceptedLoading
}: Params) => {
    const { t } = useTranslation(["common"]);


    return (
        <SignumGeneralDialog
            title={t("OSH Message")}
            handleSubmit={() => {
                setIsISGmessageConfirmed(true);
            }}
            onHide={() => {
                setShowISGMessage(false);
                setIsISGmessageConfirmed(false);
            }}
            show={showISGMessage}
            setShow={setShowISGMessage}
            modal={false}
            dialogStyle={{ width: "30%" }}
            submitButtonLoading={isgAcceptedLoading}
        >
            <Divider />
            <p className="text-xl font-semibold		">{message && message.name}</p>
            <p>{message && message.description}</p>
        </SignumGeneralDialog>
    );
};
