import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Toolbar } from "primereact/toolbar";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkorderForms } from "./hooks/workorder.form.hooks";
import { Service, useForms } from "./hooks";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";

type FormsTableProps = {
  selectedFormType: any;
  selectedService: Service;
};

export const FormsTable = ({ selectedFormType, selectedService }: FormsTableProps) => {
  const navigate = useNavigate();
  const [forms, setForms] = useState<any[]>([]);
  const [createForm, setCreateForm] = useState<any>({
    visible: false,
    name: "",
  });
  const { data, loading } = useForms(selectedService, { formTypeId: selectedFormType.id });

  useEffect(() => {
    if (data?.formTypes) {
      const _forms = data?.formTypes[0].forms as any;
      if (_forms) {
        setForms(
          _forms.map((form: any) => ({
            ...form,
            revisionNumber: form.formRevisions[0].revisionNumber,
            formJson: form.formRevisions[0].formJson,
          })),
        );
      }
    }
  }, [data]);

  const actionBodyTemplate = (rowData: any) => {
    return (
      <Button
        icon="pi pi-pencil"
        onClick={() => {
          navigate(`/form-builder/${rowData.id}?service=${selectedService}`);
        }}
      />
    );
  };
  const startContent = () => {
    return (
      <Button
        label="New"
        icon="pi pi-plus"
        className="p-button-success"
        onClick={() => {
          setCreateForm({ visible: true, name: "" });
          // navigate("/form-builder/create");
        }}
      />
    );
  };
  return (
    <>
      <Dialog
        header="Create Form"
        visible={createForm.visible}
        style={{ minWidth: "25vw" }}
        onHide={() => {
          if (createForm.visible) {
            setCreateForm({ visible: false, name: "" });
          }
        }}
        footer={() => (
          <div>
            <Button
              label="Cancel"
              icon="pi pi-check"
              onClick={() =>
                setCreateForm({
                  visible: false,
                  name: "",
                })
              }
              autoFocus
            />
            <Button
              label="Create"
              icon="pi pi-check"
              onClick={() => {
                setCreateForm({ visible: false, name: "" });
                navigate(
                  "/form-builder/create?name=" +
                    createForm.name +
                    "&formTypeId=" +
                    selectedFormType.id +
                    "&service=" +
                    selectedService,
                );
              }}
              autoFocus
            />
          </div>
        )}
      >
        <div className="flex flex-column gap-2">
          <label htmlFor="name">Name</label>
          <InputText
            id="name"
            value={createForm.name}
            onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
          />
        </div>
      </Dialog>
      <Card title={selectedFormType ? `${selectedFormType.name}'s Forms` : ""} className="mb-6">
        <div className="py-3">
          <Toolbar start={startContent} />
        </div>
        <DataTable value={forms} tableStyle={{ minWidth: "50rem" }} loading={loading}>
          <Column field="name" header="Name"></Column>
          <Column field="revisionNumber" header="Revision"></Column>
          <Column header="Action" body={actionBodyTemplate}></Column>
        </DataTable>
      </Card>
    </>
  );
};
