import { useTranslation } from "react-i18next";
import "../../SiteHome/style/siteHomeStyle.css";
import { Button } from "primereact/button";
import { DataView } from "primereact/dataview";
import { Tag } from "primereact/tag";

interface Props {
  selectedRoom?: any;
}

export const SiteFloorRoomGeneralInfo = ({ selectedRoom }: Props) => {
  const { t } = useTranslation(["common"]);

  const spaceOfPersons = [
    {
      id: "1",
      period: "2 Dönem Malik",
      subscriptionNo: "986229997",
      startDate: "05/12/2024",
      endDate: "05/12/2024",
      address: "ŞAHİNTEPE MAH. 133398 NOLU CAD. 2B/18",
      phone: "+90-531-912-06-25",
      name: "KADRİYE ŞAHİN",
      TCKN: "12345678901",
      status: "active",
      balance: 20817.76,
      lastPaymentDate: "10/05/2024",
    },
    {
      id: "2",
      period: "1 Dönem Sakin",
      subscriptionNo: "986229998",
      startDate: "01/01/2024",
      endDate: "31/12/2024",
      address: "ATA MAH. 456789 NOLU CAD. 3A/5",
      phone: "+90-532-123-45-67",
      name: "AHMET YILMAZ",
      TCKN: "10987654321",
      status: "active",
      balance: 15000.5,
      lastPaymentDate: "15/04/2024",
    },
    {
      id: "3",
      period: "3 Dönem Malik",
      subscriptionNo: "986229999",
      startDate: "15/03/2024",
      endDate: "15/09/2024",
      address: "CUMHURİYET MAH. 789012 NOLU CAD. 1C/10",
      phone: "+90-533-987-65-43",
      name: "ELİF KAYA",
      TCKN: "98765432109",
      status: "passive",
      balance: 25000.0,
      lastPaymentDate: "25/10/2024",
    },
  ];

  //   const getSeverity = (properties: any) => {
  //     switch (properties.inventoryStatus) {
  //       case "Zamanında":
  //         return "success";

  //       case "LOWSTOCK":
  //         return "warning";

  //       case "Gecikmiş":
  //         return "danger";

  //       default:
  //         return null;
  //     }
  //   };

  const itemTemplate = (person: any, index: number) => {
    return (
      <div className="col-12">
        <div className="flex flex-column xl:flex-row xl:align-items-start p-4 gap-4">
          <div className="flex flex-column sm:flex-row justify-content-between align-items-center xl:align-items-start flex-1 gap-4">
            <div className="flex flex-column align-items-center sm:align-items-start gap-3">
              <div className="text-2xl font-bold text-900">
                {person?.lastPaymentDate < new Date().toISOString().split("T")[0] ? (
                  <Button
                    icon="pi pi-exclamation-circle"
                    className="p-button p-button-danger mr-1"
                    severity="secondary"
                    rounded
                  />
                ) : (
                  <Button icon="pi pi-clock" className="p-button p-button-success mr-1" severity="secondary" rounded />
                )}

                <span>{person?.name}</span>
              </div>
              <div className="flex align-items-center gap-3">
                <span className="flex align-items-center gap-2">
                  <span className="">{person?.TCKN}</span>
                </span>
              </div>
              <div className="flex align-items-center gap-3">
                <span className="flex align-items-center gap-2">
                  <span className="">{person?.address}</span>
                </span>
              </div>
              <div className="flex align-items-center gap-3">
                <span className="flex align-items-center gap-2">
                  <span className="">{person?.phone}</span>
                </span>
              </div>
              <div className="flex align-items-center gap-3">
                <span className="flex align-items-center gap-2">
                  <i className="pi pi-calendar"></i>
                  <span className="font-semibold">
                    {person?.startDate} - {person?.endDate}
                  </span>
                </span>
              </div>
              <div className="flex align-items-center gap-3">
                <span className="flex align-items-center gap-2">
                  <i className="pi pi-tag"></i>
                  <span className="font-semibold">{person?.period}</span>
                </span>
                <span
                  className={
                    person?.status === "active" ? "p-tag p-component p-tag-success" : "p-tag p-component p-tag-warning"
                  }
                  data-pc-name="tag"
                  data-pc-section="root"
                >
                  <span className="p-tag-value" data-pc-section="value">
                    {person?.status === "active" ? "Aktif" : "Pasif"}
                  </span>
                  <span></span>
                </span>
              </div>
            </div>
            <div className="flex sm:flex-column align-items-center sm:align-items-end gap-3 sm:gap-2">
              <span className="text-2xl font-semibold">{person?.balance?.toFixed(3)} ₺</span>
              <span className="font-semibold" style={{ color: "green" }}>
                Abone No: {person?.subscriptionNo}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="card">
      <div className="grid">
        <div className="col-12 md:col-8 lg:col-8 pt-0" style={{ width: "100%" }}>
          <div className="text-900 font-bold text-2xl">
            <p
              className="site-defination-title"
              style={{ backgroundColor: "#aebbc3", padding: "8px", borderRadius: "8px", color: "#36444f" }}
            >
              {" "}
              <i className="text-2xl pi pi-map-marker mr-2"></i>
              BEYKOZ TOKATKÖY 2. ETAP SİTESİ <br />
              8897/2 | A-1 | Daire 1 | 85.69 m²
            </p>
            {t("Persons")}
            <div className="my-prperties-divider"></div>
          </div>
        </div>

        <div className="col-12">
          <DataView value={spaceOfPersons} itemTemplate={(item, layout) => itemTemplate(item, 0)} paginator rows={5} />
        </div>
      </div>
    </div>
  );
};
