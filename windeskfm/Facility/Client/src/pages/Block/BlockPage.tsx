import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { TabView, TabPanel } from "primereact/tabview";
import { RequestsTable } from "./components";
import { MaterialDetailPage } from "./MaterialDetailPage";

const BlockPage = () => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [requestIdProp, setRequestIdProp] = useState("");
  const [requestEdit, setRequestEdit] = useState(false);

  useEffect(() => {
    console.log("requestIdProp", requestIdProp);
  }, [requestIdProp]);

  return (
    <div className="container">
      <div className="card">
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header={t("Request")}>
            <RequestsTable
              setActiveIndex={setActiveIndex}
              setRequestIdProp={setRequestIdProp}
              setRequestEdit={setRequestEdit}
            />
          </TabPanel>
          {requestIdProp !== "" && (
            <TabPanel header={t("Materials")}>
              <MaterialDetailPage
                requestIdProp={requestIdProp}
                purchasingEdit={requestEdit}
                setRequestEdit={setRequestEdit}
              />
            </TabPanel>
          )}
        </TabView>
      </div>
    </div>
  );
};

export default BlockPage;
