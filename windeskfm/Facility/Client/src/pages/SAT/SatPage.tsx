import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PurchasingTable } from "./components/PurchasingTable";
import { TabView, TabPanel } from 'primereact/tabview';
import { MaterialTable } from "./components";

const SATPage = () => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [showPurchasingForm, setShowPurchasingForm] = useState(false);
  const [purchasingIdProp, setpurchasingIdProp] = useState("");
  const [purchasingEdit,setPurchasingEdit] = useState(false);

  return (
    <div className="container">
      <div className="card">

        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("Purchasing Requests")}>
            <PurchasingTable
              setActiveIndex={setActiveIndex}
              showPurchasingForm={showPurchasingForm}
              setShowPurchasingForm={setShowPurchasingForm}
              setpurchasingIdProp={setpurchasingIdProp}
              setPurchasingEdit={setPurchasingEdit}
            />
          </TabPanel>
          {purchasingIdProp !== "" && <TabPanel header={t("Request")}>
            <MaterialTable 
            showPurchasingForm={showPurchasingForm}
            setShowPurchasingForm={setShowPurchasingForm}
            purchasingIdProp={purchasingIdProp}
            setActiveIndex={setActiveIndex}
            purchasingEdit={purchasingEdit}
            setPurchasingEdit={setPurchasingEdit}
            />
          </TabPanel>}
        </TabView>
      </div>
    </div>
  );
};

export default SATPage;