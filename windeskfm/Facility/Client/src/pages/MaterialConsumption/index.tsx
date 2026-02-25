import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import RequestsTable from "./tabs/RequestTable";
import RequestDetail from "./tabs/RequestDetail";

const MaterialConsumption = () => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [requestId, setRequestId] = useState("");
  return (
    <div className="container">
      <div className="card">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("Requests")}>
            <RequestsTable
              setActiveIndex={setActiveIndex}
              setRequestId={setRequestId}
              //   setRequestEdit={setRequestEdit}
            />
          </TabPanel>
          {requestId !== "" && (
            <TabPanel header={t("Materials")}>
              <RequestDetail
                setActiveIndex={setActiveIndex}
                requestId={requestId}
                // purchasingEdit={requestEdit}
                // setRequestEdit={setRequestEdit}
              />
            </TabPanel>
          )}
        </TabView>
      </div>
    </div>
  );
};

export default MaterialConsumption;
