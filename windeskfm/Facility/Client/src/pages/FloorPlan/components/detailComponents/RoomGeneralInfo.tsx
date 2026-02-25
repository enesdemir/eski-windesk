import { useEffect } from "react";
import { useTranslation } from "react-i18next";

enum FacilityStatusTypes{
  InUsed = "FacilityStatus1",
  OutOfUsed= "FacilityStatus2"
}
interface Params {
  selectedRoom: any;
}

export const RoomGeneralInfo = ({ selectedRoom }: Params) => {
  const { t } = useTranslation(["common"]);

  // useEffect(() => {
  //   console.log("selectedRoom fdfdf", selectedRoom);
  // }, [selectedRoom]);

  return (
    <div>
      <div className="flex flex-row flex-wrap">
        <div className="text-800 font-bold text-2xl my-2 	">{selectedRoom?.name} </div>
        <div className={selectedRoom?.status?.code === FacilityStatusTypes.InUsed ? "bg-green-400 mt-1 ml-4" : "bg-gray-400 mt-1 ml-4"} style={{ width: "3vh", height: "3vh", borderRadius: "50%" }} />
      </div>
      <GradientDiv />
      <div className="surface-100 p-2 border-round-lg my-2">
        <p className="text-800">{t("Net Area")} </p>
        {selectedRoom?.netArea ? <p className="text-800 text-lg">{selectedRoom?.netArea} m²</p> : <p className="text-800 text-lg">-</p>}
      </div>

      <div className="surface-100 p-2 border-round-lg my-2">
        <p className="text-800">{t("Location")} </p>
        <p className="text-800 text-lg">{selectedRoom?.locationName}</p>
      </div>

      <div className="surface-100 p-2 border-round-lg my-2">
        <p className="text-800">{t("Category")} </p>
        <p className="text-800 text-lg">{selectedRoom?.category}</p>
      </div>

      <div className="surface-100 p-2 border-round-lg my-2">
        <p className="text-800">{t("Status")} </p>
        {selectedRoom?.status ? <p className="text-800 text-lg">{selectedRoom?.status?.name}</p> : <p className="text-800 text-lg">-</p>}
      </div>

    
    </div>
  );
};

export const GradientDiv = () => {
  return (
    <div
      style={{
        height: "3px",
        background: "linear-gradient(90deg, var(--primary-color) 0%, rgba(33, 150, 243, 0) 90%)",
        marginBottom: "2rem",
      }}
    ></div>
  );
};
