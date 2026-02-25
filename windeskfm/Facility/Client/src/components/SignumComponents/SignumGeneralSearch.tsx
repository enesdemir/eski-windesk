import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import "../../pages/MaintenancePlanning/styles/maintenancePlaningForm.scss";
import { SignumGeneralDialog } from "./SignumGeneralDialog";
import { ILazyParams } from "../../interfaces/signumTable";

interface Params {
  visible?: boolean;
  setVisible?: React.Dispatch<React.SetStateAction<boolean>>;
  lazyParams?: ILazyParams;
  setLazyParams?: React.Dispatch<React.SetStateAction<any>>;
  handleReset?: () => void;
  budgetTable?: boolean;
  tiredMenuTemplate?: React.ReactNode;
}

export const SignumGeneralSearch = ({
  visible = true,
  setVisible,
  lazyParams,
  setLazyParams,
  handleReset,
  budgetTable,
  tiredMenuTemplate,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [globalFilterValue, setGlobalFilterValue] = useState("");

  const handleGlobalSearch = async (event: any) => {
    if (event.key === "Enter" || event.type === "click") {
      event.preventDefault();

      if (globalFilterValue !== "") {
        setLazyParams &&
          setLazyParams((prev: ILazyParams | undefined) => {
            return {
              ...prev,
              filters: {
                searchValueGlobal: globalFilterValue,
              },
            };
          });
      } else {
        handleReset && handleReset();
      }
    }
  };

  const onGlobalFilterChange = async (e: any) => {
    const value = e.target.value;
    setGlobalFilterValue && setGlobalFilterValue(value);
    if (e.target.value === "") {
      handleReset && handleReset();
    }
  };

  const globalSearchField = () => {
    return (
      <>
        <div className="formgrid grid">
          <div className="m-2">
            <span className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                value={globalFilterValue}
                onKeyDown={handleGlobalSearch}
                onChange={onGlobalFilterChange}
                placeholder={t("Search")}
              />
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <div style={{ display: "flex", justifyContent: "end" }}>
      {tiredMenuTemplate && budgetTable && tiredMenuTemplate}

      <Button
        icon="pi pi-search"
        title={t("Advance Search")}
        className="p-button-rounded mr-2 flex flex-row-reverse p-button-help mb-3"
        onClick={() => {
          setVisible && setVisible(true);
        }}
      />

      <SignumGeneralDialog
        show={visible}
        setShow={setVisible}
        modal={false}
        handleSearch={(e) => {
          handleGlobalSearch(e);
        }}
        handleResetFilter={() => {
          handleReset && handleReset();
          setGlobalFilterValue("");
        }}
      >
        <TabView>
          <TabPanel header={t("Global Search")}>{globalSearchField()}</TabPanel>
        </TabView>
      </SignumGeneralDialog>
    </div>
  );
};
