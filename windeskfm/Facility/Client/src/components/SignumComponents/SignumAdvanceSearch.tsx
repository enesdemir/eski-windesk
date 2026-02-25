import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import "../../pages/MaintenancePlanning/styles/maintenancePlaningForm.scss";
import { SignumGeneralDialog } from "./SignumGeneralDialog";

interface Params {
  handleGlobalSearch: (event: any) => Promise<void>;
  handleGlobalReset: () => void;
  handleRelationalSearch?: (event: any) => Promise<void>;
  handleRelationalReset?: () => void;
  relationalSearch?: React.ReactNode;
  isRelationalSearch?: boolean;
  visible?: boolean;
  setVisible?: React.Dispatch<React.SetStateAction<boolean>>;
  globalFilterValue?: string;
  setGlobalFilterValue?: React.Dispatch<React.SetStateAction<string>>;
}

export const SignumAdvanceSearch = ({
  handleGlobalSearch,
  handleGlobalReset,
  relationalSearch,
  isRelationalSearch,
  handleRelationalSearch,
  handleRelationalReset,
  visible = true,
  setVisible,
  globalFilterValue,
  setGlobalFilterValue,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [activeIndex, setActiveIndex] = useState(0);

  const onGlobalFilterChange = async (e: any) => {
    const value = e.target.value;
    setGlobalFilterValue && setGlobalFilterValue(value);
    if (e.target.value === "") {
      handleGlobalReset();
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
          isRelationalSearch && activeIndex === 1 && handleRelationalSearch !== undefined
            ? handleRelationalSearch(e)
            : handleGlobalSearch(e);
        }}
        handleResetFilter={() => {
          isRelationalSearch && activeIndex === 1 && handleRelationalReset !== undefined
            ? handleRelationalReset()
            : handleGlobalReset();
            setGlobalFilterValue && setGlobalFilterValue("");
        }}
      >
        {isRelationalSearch === true ? (
          <TabView
            activeIndex={activeIndex}
            onTabChange={(e: any) => {
              setActiveIndex(e?.index);
            }}
          >
            <TabPanel header={t("Global Search")}>{globalSearchField()}</TabPanel>

            <TabPanel header={t("Relational Search")}>
              <div className="formgrid grid">
                {relationalSearch}
                <div className="ml-2 mt-5">
                  <Button
                    type="button"
                    icon="pi pi-filter-slash"
                    label={t("Clear")}
                    className="p-button-outlined"
                    onClick={handleRelationalReset}
                  />
                </div>

                <div className="ml-2 mt-5">
                  <Button
                    type="button"
                    icon="pi pi-search"
                    label={t("Search")}
                    className="p-button"
                    onClick={handleRelationalSearch}
                  />
                </div>
              </div>
            </TabPanel>
          </TabView>
        ) : (
          <TabView>
            <TabPanel header={t("Global Search")}>{globalSearchField()}</TabPanel>
          </TabView>
        )}
      </SignumGeneralDialog>
    </div>
  );
};
