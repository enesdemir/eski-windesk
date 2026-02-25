import { Paginator } from "primereact/paginator";

import RequestTab from "./RequestTab";

const RequestsGrid = (props: any) => {
  return (
    <div className="col-3 p-0">
      <div className="flex flex-column w-full">
        {props.requests.map((item: any) => (
          <RequestTab
            key={item.id}
            isSelected={props.selectedRequest?.id === item.id}
            item={item}
            changeTab={() => {
              props.setSelectedRequest(item);
            }}
          />
        ))}
      </div>
      <Paginator
        className="m-0 p-0 py-2 pr-3"
        pageLinkSize={3}
        first={props.page * 10}
        rows={10}
        totalRecords={props.totalRecords}
        onPageChange={props.onPageChange}
      />
    </div>
  );
};

export default RequestsGrid;
