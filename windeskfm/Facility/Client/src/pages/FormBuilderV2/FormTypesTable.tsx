import { Card } from "primereact/card";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/hook";
import { Service, useFormTypes } from "./hooks";

type FormTypesTableProps = {
  selectedFormType: any;
  onFormTypeSelect: (e: any) => void;
  selectedService: Service;
};

export const FormTypesTable = ({ selectedFormType, onFormTypeSelect, selectedService }: FormTypesTableProps) => {
  const auth = useAppSelector((state) => state.auth);
  const [formTypes, setFormTypes] = useState<any[]>([]);
  const { data, loading } = useFormTypes(selectedService, { realm: auth.auth.realm! });

  useEffect(() => {
    if (data && data.formMains.length > 0) {
      setFormTypes(data.formMains[0].formTypeMain?.[0].formTypes);
    }
  }, [data]);

  return (
    <Card title="Form Types" className="mb-6">
      <DataTable
        value={formTypes}
        tableStyle={{ minWidth: "50rem" }}
        selectionMode="single"
        onRowSelect={onFormTypeSelect}
        selection={selectedFormType}
        // onSelectionChange={(e) => setSelectedFormType(e.value)}
        loading={loading}
      >
        <Column field="name" header="Name"></Column>
      </DataTable>
    </Card>
  );
};
