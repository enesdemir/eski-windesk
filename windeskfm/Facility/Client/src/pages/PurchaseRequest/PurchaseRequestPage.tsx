import { useEffect, useState } from "react";
import { SignumLoading } from "../../components/SignumComponents";
import RequestGrid from "./components/RequestGrid";
import RequestsListGrid from "./components/RequestsListGrid";
import PurchasingForm from "./forms/PurchasingForm";
import usePurchaseRequest from "./hooks/usePurchaseRequest";
import { Divider } from "primereact/divider";

const PurchaseRequestPage = () => {
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(0);
  const [totalRecords, setTotalRecords] = useState(120);

  // add new purchasing request
  const [addDia, setAddDia] = useState(false);

  const { getRequests } = usePurchaseRequest({ setLoading, setRequests, setTotalRecords });

  useEffect(() => {
    getRequests(page);
  }, [page]);

  return (
    <div className="container">
      <PurchasingForm
        setAddDia={setAddDia}
        addDia={addDia}
        setSelectedRequest={setSelectedRequest}
        getRequests={() => {
          getRequests(page);
        }}
      />

      {loading ? (
        <SignumLoading />
      ) : (
        <>
          {/* <SignumToolbar
            addTitle={t("New Request")}
            handleAdd={() => {
              setAddDia(true);
            }}
          /> */}
          <div className="card">
            <Divider />
            <div className="grid m-2" style={{ minHeight: "300px" }}>
              <RequestsListGrid
                selectedRequest={selectedRequest}
                requests={requests}
                setSelectedRequest={setSelectedRequest}
                page={page}
                totalRecords={totalRecords}
                onPageChange={(e: any) => {
                  setPage(e.page);
                }}
              />
              {selectedRequest && (
                <RequestGrid
                  requests={requests}
                  selectedRequest={selectedRequest}
                  getRequests={() => {
                    getRequests(page);
                    setSelectedRequest(null);
                  }}
                />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PurchaseRequestPage;
