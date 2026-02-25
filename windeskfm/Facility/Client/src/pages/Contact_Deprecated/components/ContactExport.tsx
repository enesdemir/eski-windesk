import ContactService from "./../../../services/contact";
import useToast from "./../../../hooks/useToast";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useTranslation } from "react-i18next";

export function ContactExport(
    { exportDia, setExportDia }:
        { exportDia: boolean, setExportDia: any }) {
    const { toast } = useToast();
    const { t } = useTranslation(["common"]);

    const exportContact = () => {
        ContactService.exportContacts()
            .then(async (res) => {
                let blob = new Blob([res.data])
                let link = document.createElement('a')
                link.href = window.URL.createObjectURL(blob)
                link.download = 'Contacts.xlsx'
                link.click()
                setExportDia(false);
            })
            .catch((err) => {
                toast?.current?.show({
                    severity: "error",
                    summary: "Error",
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                });
            });
    };

    return (

        <Dialog
        id="ExportDialog"
            header={t("Export")}
            visible={exportDia}
            style={{ width: "40vw" }}
            footer={() => (
                <div id="ExportBox">
                    <Button
                    id="CancelBtn"
                        label={t("Cancel")}
                        icon="pi pi-times"
                        onClick={() => {
                            setExportDia(false);
                        }}
                        className="p-button-text"
                    />
                    <Button
                    id="ExportBtn"
                        label={t("Export")}
                        icon="pi pi-check"
                        onClick={() => exportContact()}
                        autoFocus
                    />
                </div>
            )}
            onHide={() => {
                setExportDia(false);
            }}
        >
            <span>
                {t("Are you sure you want to export the contacts?")}
            </span>

        </Dialog>

    )
}
