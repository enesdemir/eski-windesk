import React, { useEffect, useState } from "react";

import { TabView, TabPanel } from "primereact/tabview";
import { ProgressSpinner } from "primereact/progressspinner";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";

import { Dropdown } from "primereact/dropdown";

//form
import ResourceForm from "./ResourceForm";
import SpareForm from "./SpareForm";
import ComponentForm from "./ComponentForm";

interface Params {
  submitted: boolean;
  setSubmitted: any;
  selectedNodeKey: string;
  selectedNodeId: string;
  editDia: boolean;
  addDia: boolean | undefined;
  getMaterials: () => void;
  setAddDia: React.Dispatch<React.SetStateAction<boolean>>;
  setEditDia: React.Dispatch<React.SetStateAction<boolean>>;
  isUpdate: boolean;
  setIsUpdate: React.Dispatch<React.SetStateAction<boolean>>;
  setShowPurchasingForm: React.Dispatch<React.SetStateAction<boolean>>;
  purchasingId: any;
}

const MaterialForm = ({
  submitted,
  setSubmitted,
  selectedNodeKey,
  selectedNodeId,
  editDia,
  addDia,
  getMaterials,
  setAddDia,
  setEditDia,
  isUpdate,
  setIsUpdate,
  setShowPurchasingForm,
  purchasingId,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [selectedType, setSelectedType] = useState(null);
  const selectTypes = [
    { label: t("Spare"), value: "spare" },
    { label: t("Resource"), value: "resource" },
    { label: t("Component"), value: "component" },
  ];

  const accountAssignments = [
    { label: t("Stocked Material"), value: "-" },
    { label: t("Material Instead of Cost"), value: "K" },
    { label: t("Material to Internal Order"), value: "F" },
    { label: t("Material to YOY"), value: "Y" },
  ];

  const [selectedAccountAssignment, setSelectedAccountAssignment] = useState("-");

  useEffect(()=>{
    setSelectedType(null)
  },[addDia])

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
            setShowPurchasingForm(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          autoFocus
        />
      </div>
    );
  };

  if (editDia && !data) {
    return (
      <div className="form-spinner">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <form>
      <Dialog
        header={editDia ? t("Edit Item") : addDia && t("New Material")}
        visible={editDia ? editDia : addDia && addDia}
        style={{ width: "30vw" }}
        footer={editDia ? renderFooterEdit : addDia && renderFooterAdd}
        onHide={() => {
          editDia ? setEditDia(false) : addDia && setAddDia(false);
        }}
        blockScroll
      >
        <TabView>
          <TabPanel header={t("Material Information")}>
            <div className="field">
              <h5 className="required" style={{ marginBottom: "0.5em" }}>
                {t("Type")}
              </h5>
              <Dropdown
                value={selectedType}
                onChange={(e) => setSelectedType(e.value)}
                options={selectTypes}
                virtualScrollerOptions={{ itemSize: 38 }}
                placeholder={t("Select Type")}
                className="w-full"
                emptyMessage={t("No Data Found")}
              />
            </div>

            {selectedType === "component" && (
              <ComponentForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                data={data}
                setData={setData}
                purchasingId={purchasingId}
                editDia={editDia}
                setEditDia={setEditDia}
                addDia={addDia}
                setAddDia={setAddDia}
                getMaterials={getMaterials}
                selectedNodeId={selectedNodeId}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                accountAssignments={accountAssignments}
                selectedAccountAssignment={selectedAccountAssignment}
                setSelectedAccountAssignment={setSelectedAccountAssignment}
              />
            )}

            {selectedType === "resource" && (
              <ResourceForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                data={data}
                setData={setData}
                purchasingId={purchasingId}
                editDia={editDia}
                setEditDia={setEditDia}
                addDia={addDia}
                setAddDia={setAddDia}
                getMaterials={getMaterials}
                selectedNodeId={selectedNodeId}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                accountAssignments={accountAssignments}
                selectedAccountAssignment={selectedAccountAssignment}
                setSelectedAccountAssignment={setSelectedAccountAssignment}
              />
            )}
            {selectedType === "spare" && (
              <SpareForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                data={data}
                setData={setData}
                purchasingId={purchasingId}
                editDia={editDia}
                setEditDia={setEditDia}
                addDia={addDia}
                setAddDia={setAddDia}
                getMaterials={getMaterials}
                selectedNodeId={selectedNodeId}
                isUpdate={isUpdate}
                setIsUpdate={setIsUpdate}
                accountAssignments={accountAssignments}
                selectedAccountAssignment={selectedAccountAssignment}
                setSelectedAccountAssignment={setSelectedAccountAssignment}
              />
            )}
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default MaterialForm;
