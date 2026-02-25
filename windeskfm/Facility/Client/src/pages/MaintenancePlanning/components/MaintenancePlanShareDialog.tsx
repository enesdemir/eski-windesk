import html2canvas from "html2canvas";
import Parser from "html-react-parser";
import { jsPDF } from "jspdf";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import UserService from "../../../services/users";

interface Params {
  setShareVisible: any;
  shareVisible: any;
  selectedMaintenancePlanning: any;
}

export const MaintenancePlanShareDialog = ({ setShareVisible, shareVisible, selectedMaintenancePlanning }: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const ExportPdf = () => {
    setTimeout(() => {
      const input: any = document.getElementById("maintenance-plan-detail");
      html2canvas(input, {
        // logging: true, letterRendering: 1, allowTaint: false,
        useCORS: true,
      }).then((canvas) => {
        // html2canvas(input).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");

        var imgWidth = 210;
        var pageHeight = 340;
        var imgHeight = (canvas.height * imgWidth) / canvas.width;
        var heightLeft = imgHeight;
        var doc = new jsPDF("p", "mm", "a4", true);
        var position = 0;

        doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        if (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          doc.addPage();
          doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
        doc.save("Maintenance Plan Detail" + new Date() + ".pdf");
      });
    }, 1000);
  };

  const emailText =
    '<div class="row">' +
    "<h3>" +
    t("Maintenance Plan Detail") +
    "</h3>" +
    '<p className="m-0"><b>' +
    selectedMaintenancePlanning?.name +
    "</b></p>" +
    "</div>";

  const SendEmail = () => {
    const user: any[] = [
      {
        id: "76639104-a836-49f5-bc92-895daab81d45",
        email: "yagmur.dogan@signumtte.com", //TO DO !!!!!!! 
      },
    ];

    UserService.sendNotificationsToUserWithEmail({
      userArray: user,
      content: emailText,
    })
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Maintenance Plan Has Been Sent"),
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
    <div className="col-12">
      <Dialog
        header={t("Share")+ "/" + t("Download")}
        visible={shareVisible}
        style={{ width: "50vw" }}
        onHide={() => setShareVisible(false)}
      >
        <div className="grid">
          <div className="col-12 share-buttons" style={{ borderBottom: "1px solid #dee2e6" }}>
            <Button
              title={t("Download PDF")}
              icon="pi pi-download"
              className="p-button-rounded p-button-success mr-2"
              style={{ float: "right" }}
              onClick={() => {
                ExportPdf();
              }}
              size={"small"}
            />
            <Button
              title={t("Send E-mail")}
              icon="pi pi-send"
              className="p-button-rounded p-button-success mr-2"
              style={{ float: "right" }}
              onClick={() => {
                SendEmail();
              }}
              size={"small"}
            />
          </div>
          <div className="col-12" id="maintenance-plan-detail" style={{ padding: "3rem" }}>
            {Parser(String(emailText))}
          </div>
        </div>
      </Dialog>
    </div>
  );
};
