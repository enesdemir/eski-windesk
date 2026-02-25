import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import React, { useEffect, useState } from "react";

import Languages from "../../../DataSets/Languages";
import languages from "../../../DataSets/Languages";

interface Product {
  id: number;
  user: string;
  sessionStart: string;
  lastAccess: string;
  ipAddress: string;
}

const SessionTable = () => {
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const handleTerminateSession = (userId: number) => {
    // Logic to terminate the session for the given user
    console.log("Terminating session for user:", userId);
  };

  const headerCheckbox = (
    <input
      type="checkbox"
      onChange={(e) => {
        if (e.target.checked) {
          setSelectedProducts(products);
        } else {
          setSelectedProducts([]);
        }
      }}
    />
  );

  const rowCheckbox = (rowData: Product) => (
    <input
      type="checkbox"
      checked={selectedProducts.some((product) => product.id === rowData.id)}
      onChange={(e) => {
        const checked = e.target.checked;
        if (checked) {
          setSelectedProducts((prevSelected) => [...prevSelected, rowData]);
        } else {
          setSelectedProducts((prevSelected) => prevSelected.filter((product) => product.id !== rowData.id));
        }
      }}
    />
  );

  const terminateButton = (rowData: Product) => (
    <Button
      label="Terminate"
      icon="pi pi-times"
      className="p-button-danger"
      onClick={() => handleTerminateSession(rowData.id)}
    />
  );

  return (
    <div className="card">
      <DataTable
        value={languages}
        // selection={selectedProducts}
        // onSelectionChange={(e) => setSelectedProducts(e.value as Product[])}
        dataKey="id"
      >
        <Column
          selectionMode="multiple"
          headerStyle={{ width: "3rem" }}
          header={headerCheckbox}
          body={rowCheckbox}
        ></Column>
        <Column field="code" header="User"></Column>
        <Column field="name" header="Session Start" style={{ width: "5%" }}></Column>
        <Column field="description" header="Last Access"></Column>
        <Column field="price" header="IP Address"></Column>
        <Column header="Terminate Session" body={terminateButton}></Column>
      </DataTable>
    </div>
  );
};

export default SessionTable;
