import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import moment from "moment";
import React from "react";
import { useTranslation } from "react-i18next";

import { SignumSlidingDialog } from "../../../../../components/SignumComponents";
import { useAppSelector } from "../../../../../app/hook";
import "../../../styles/CreatePdf.css";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

interface Params {
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  task: any;
  children: React.ReactNode;
}

export const CreatePdfActions = ({ show, setShow, task = null, children }: Params) => {
  const { t } = useTranslation(["common"]);
  const [fileDownloadLoading, setFileDownloadLoading] = React.useState<any>(false);
  const auth = useAppSelector((state) => state.auth);
  const realm = auth.auth.realm;

  const dateData = [
    {
      title: t("Date"),
      content: task?.createdAt ? moment(task?.createdAt).format("DD-MM-YYYY") : "-",
    },
    {
      title: t("Time"),
      content: task?.createdAt ? moment(task?.createdAt).format("HH:mm:ss") : "-",
    },
  ];

  const companyData = [
    {
      title: t("Company Name"),
      content: (realm === "IFM" && "IFM") || (realm === "SIGNUMDEMO" && "SİGNUM DEMO"),
    },
    {
      title: t("Address"),
      content:
        (realm === "IFM" && "Finanskent Mahallesi Finans Caddesi No: 46/3 İç Kapı No: 1 Ümraniye/İstanbul") ||
        (realm === "SIGNUMDEMO" && "Hacettepe, Teknokent Ar Ge 5, 06800 Çankaya/Ankara"),
    },
    {
      title: t("Phone Number"),
      content: (realm === "IFM" && "+90 216 690 05 00") || (realm === "SIGNUMDEMO" && "+90 312 491 28 13"),
    },
  ];

  const ExportPdf = () => {
    setFileDownloadLoading(true);

    setTimeout(() => {
      const input = document.getElementById("wo-pdf-detail") as HTMLElement;

      html2canvas(input, {
        logging: true,
        scale: 5,
        allowTaint: false,
        useCORS: true,
      }).then((canvas) => {
        const imgData = canvas.toDataURL("image/png");

        var imgWidth = 210;
        var pageHeight = 340;
        var imgHeight = (canvas.height * imgWidth) / canvas.width;
        var heightLeft = imgHeight;
        var doc = new jsPDF("p", "mm", "a4", true);
        //not: true değeri boyutu sıkıştırdı
        var position = 0;

        doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;

        if (heightLeft >= 0) {
          position = heightLeft - imgHeight;
          doc.addPage();
          doc.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
          heightLeft -= pageHeight;
        }
        doc.save(t("Work Order") + "-" + moment(new Date()).format("DD-MM-YYYY HH:mm") + ".pdf");
        setFileDownloadLoading(false);
      });
    }, 1000);
  };

  return (
    <SignumSlidingDialog
      show={show}
      setShow={setShow}
      title={t("Create PDF")}
      dialogStyle={{
        width: "50vw",
        height: "100%",
        boxSizing: "border-box",
      }}
      fileName={task?.id + "-" + task?.name}
      handleDownload={() => ExportPdf()}
      pdfCreate={true}
      modal={false}
      submitButtonLoading={fileDownloadLoading}
    >
      <div style={{ border: "1px dashed #9fa9b7", borderRadius: "0.85714rem" }}>
        <div className="p-6" id={"wo-pdf-detail"}>
          <div className="grid">
            <div className="col company-info-table">
              <DataTable value={companyData} emptyMessage={t("No results found")}>
                <Column field="title" className="font-bold" headerStyle={{ display: "none" }}></Column>
                <Column field="content" headerStyle={{ display: "none" }}></Column>
              </DataTable>
            </div>
            {children}</div>
        </div>
      </div>
    </SignumSlidingDialog>
  );
};
