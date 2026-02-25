import { t } from "i18next";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator, PaginatorPageChangeEvent } from "primereact/paginator";
import { useState } from "react";

import { useMutationMutation } from "../../../../../graphql/mutations/user/userform.mutations.hooks";
import useToast from "../../../../../hooks/useToast";

interface Param {
  products: any[];
  userformLoading: boolean;
  refetch: () => void;
  columns: { field: string; header: string }[]; // Update the type of columns
}

const SessionsTab = ({ products, columns, refetch, userformLoading }: Param) => {
  // for this tab mutation part starts here
  const [
    mutationMutation,
    {
      // loading
    },
  ] = useMutationMutation({
    variables: {
      sessionId: null, // value for 'sessionId'
    },
  });
  //What will be used for mutation above code
  const { toast } = useToast();
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const onPageChange = (event: PaginatorPageChangeEvent) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  const handleTerminate = (id: any) => {
    // Assuming rowData contains session information such as session ID

    let newNode: any = { sessionId: id };
    mutationMutation({ variables: newNode })
      .then((res) => {
        refetch();
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t(id + " session has been terminated"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };
  // Calculate the subset of data to display based on current page and rows per page
  const startIndex = first;
  const endIndex = first + rows;
  const slicedProducts = products.slice(startIndex, endIndex);

  return (
    <div className="">
      <div>
        <DataTable
          value={slicedProducts}
          tableStyle={{ minWidth: "60rem" }}
          scrollable
          scrollHeight="40rem"
          loading={userformLoading}
          emptyMessage={t("No sessions found")}
        >
          <Column field="start" header="Session Start" sortable></Column>
          <Column field="lastAccess" header="Last Access" sortable></Column>
          <Column field="ipAddress" header="Ip Address"></Column>
          <Column
            key="terminate"
            header={t("Terminate")}
            body={(rowData) => {
              console.log(rowData.id, "terminate");
              return <Button onClick={() => handleTerminate(rowData.id)}> {t("Terminate")}</Button>;
            }}
          />
        </DataTable>
        <div className="">
          <Paginator
            first={first}
            rows={rows}
            totalRecords={products.length} // Adjust the totalRecords prop based on actual data
            rowsPerPageOptions={[10, 20, 30, 40, 50, 100]}
            onPageChange={onPageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default SessionsTab;
