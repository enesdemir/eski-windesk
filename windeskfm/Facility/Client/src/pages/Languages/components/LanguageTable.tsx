import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import useFetch from "./useFetch"; 

const LanguageTable = () => {
  const [combinedData, setCombinedData] = useState<any>([]);

  const [dataTr,dataEn,dataAr] =useFetch()

  useEffect(() => {
    // Check if there were any errors in useFetch
    if (dataTr && dataEn && dataAr) {
      const mergedArr = Object.keys(dataTr).map((key) => ({
        theKey: key,
        theValue1: dataTr[key],
        theValue2: dataEn[key] || null,
        theValue3: dataAr[key] || null,
      }));
      setCombinedData(mergedArr);
    }
  }, [dataTr, dataEn, dataAr]);

  return (
    <div >
      <DataTable
        value={combinedData}
        paginator
        rows={10}
        rowsPerPageOptions={[10, 50, 100, 250, 500, 1000]}
        tableStyle={{ minWidth: "50rem" }}
      >
        <Column field="theKey" header="Key" style={{ width: "25%" }}></Column>
        <Column field="theValue1" header="Tr" style={{ width: "25%" }}></Column>
        <Column field="theValue2" header="En" style={{ width: "25%" }}></Column>
        <Column field="theValue3" header="Ar" style={{ width: "25%" }}></Column>
      </DataTable>
    </div>
  );
};

export default LanguageTable;
