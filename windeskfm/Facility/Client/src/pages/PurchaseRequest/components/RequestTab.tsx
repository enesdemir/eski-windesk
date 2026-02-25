import { Tag } from "primereact/tag";

const RequestTab = ({ item, isSelected, changeTab }: any) => {
  const getConvertedDate = (date: any) => {
    return new Date(date).toLocaleDateString("tr-TR");
  };
  return (
    <div
      className={"flex justify-content-around w-100 py-2 px-2 cursor-pointer " + (isSelected && "surface-100")}
      style={{ transition: "all 0.2s ease-in-out" }}
      onClick={() => {
        changeTab();
      }}
    >
      <div style={{ width: "50%" }}>
        <p className="p-m-0 m-0 p-0">{item.topic || ""}</p>
        <p className="p-m-0 m-0 py-1 text-sm">{item.orderType || ""}</p>
        <p className="p-m-0 m-0 p-0 text-sm">{getConvertedDate(item.orderDate) || ""}</p>
      </div>
      <div className="flex flex-column justify-content-center align-items-center" style={{ width: "50%" }}>
        <h6
          style={{
            border: "1px solid black",
            borderRadius: "50%",
            width: "20px",
            height: "20px",
            textAlign: "center",
            lineHeight: "17px",
          }}
        >
          2
        </h6>
        <Tag
          className="px-4"
          severity={(item.status === "Sent" ? "success" : item.status === "Processed" ? "primary" : "info") as any}
          value={item.status}
          rounded
        ></Tag>
      </div>
    </div>
  );
};

export default RequestTab;
