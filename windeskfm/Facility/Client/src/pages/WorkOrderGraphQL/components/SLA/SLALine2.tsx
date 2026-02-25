import moment from "moment";
import { Steps } from "primereact/steps";
import { Tooltip } from "primereact/tooltip";
import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

interface Params {
  memorizedSubSlaData: any;
}
export const SLALine = ({ memorizedSubSlaData }: Params) => {
  let items = useRef<any>([]);
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    if (memorizedSubSlaData) {
      items.current = memorizedSubSlaData.map((item: any, index: number) => {
        return {
          label: "SLA " + (index + 1),
          activeIndex: item.activeIndex !== undefined ? item.activeIndex - 1 : undefined,
        };
      });

      console.log("items.current", items.current);
    }
  }, [memorizedSubSlaData]);

  let subSlaInfo = () => {
    const [days, hours, minutes] = memorizedSubSlaData?.[0]?.startState?.time
      .split(":")
      .map((num: string) => parseInt(num, 10));
    const formattedTime = `${days === 0 ? "0" : days} ${t("Day")}, ${hours === 0 ? "0" : hours} ${t("Hour")}, ${
      minutes === 0 ? "0" : minutes
    } ${t("Minute")}`;
    return (
      <div
        style={{
          backgroundColor: "white",
          padding: "1rem",
          borderRadius: "5px",
          boxShadow: "0px 0px 5px 0px #000000",
          color: "black",
        }}
      >
        <p>{t("Time")}: {formattedTime} </p>
        <p>{t("Start State")}: {memorizedSubSlaData?.[0]?.startState?.name}</p>
        <p>{t("End State")}: {memorizedSubSlaData?.[0]?.endState?.name}</p>
      </div>
    );
  };

  return (
    <>
      <Tooltip target=".sla" event="hover" position="bottom">
        {subSlaInfo()}
      </Tooltip>
      <Steps
        model={items.current} // Pass the current value of the items ref
        pt={{
          root: { className: "w-30rem" },
          step: { className: "bg-green-500" },
          label: { className: "text-black-500 sla" },
        }}
        activeIndex={items.current[0]?.activeIndex}
      />
    </>
  );
};
