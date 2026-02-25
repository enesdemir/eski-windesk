import moment from "moment";
import { Card } from "primereact/card";
import { Timeline } from "primereact/timeline";
import React from "react";
import { useTranslation } from "react-i18next";

interface Params {
  customEvents: any;
}

export const TimeLineComponent = ({ customEvents }: Params) => {
  const { t } = useTranslation(["common"]);

  const customizedContent = (item: any) => {

    const cardTitle = () => {
      return (
        <div
          className="card-title"
          style={{
            fontFamily: "Inter",
            fontSize: "0.875rem",
            fontStyle: "normal",
            fontWeight: "700",
            lineHeight: "1.125rem",
          }}
        >
          {item.userStartDate ? moment(item.userStartDate).format("DD-MM-YYYY HH:mm:ss") : moment(item.startDate).format("DD-MM-YYYY HH:mm:ss")}
          <span style={{ fontSize: "1rem", fontWeight: "400" }}>- {item.name}</span>
        </div>
      );
    };

    const subTitle = () => {
      return (
        <div
          className="card-subTitle"
          style={{
            fontFamily: "Inter",
            fontSize: "0.825rem",
            fontStyle: "normal",
            fontWeight: "400",
            lineHeight: "1.125rem",
          }}
        >
          <div>{item?.user?.[0] !== "" && <span>{item?.user + " (" + t("Task Assignee") + ")"}</span>}</div>

          <div>
            <div>
              {item.stateRejectedUsersAndDescritions && (
                <span style={{fontWeight: "700" }}>{t("Rejected User / Description:")} </span>
              )}

              {item.stateRejectedUsersAndDescritions &&
                item.stateRejectedUsersAndDescritions.map((stateItem: any, index: number) => {
                  if (index === item.stateRejectedUsersAndDescritions.length - 1) {
                    return `${stateItem.user} ${stateItem.description ? "/"+stateItem.description : " "}`;
                  } else {
                    return `${stateItem.user}, / ${stateItem.description}`;
                  }
                })}
            </div>

            <div>
              {item.stateApprovedUser && (
                <span style={{ fontWeight: "700" }}>{t("Approved User:")} </span>
              )}

              {item.stateApprovedUser &&
                item.stateApprovedUser.map((user: any, index: number) => {
                  if (index === item.stateApprovedUser.length - 1) {
                    return user;
                  } else {
                    return user + ", ";
                  }
                })}
            </div>
          </div>
        </div>
      );
    };

    return (
      <Card title={cardTitle} subTitle={subTitle}>
        <p>{item.description}</p>
      </Card>
    );
  };

  const customizedMarker = (item: any) => {
    return (
      <span
        className="flex  align-items-center justify-content-center text-white border-circle z-1 shadow-2"
        style={{ backgroundColor: "#3B82F6", width: "1.5625rem", height: "1.5625rem" }}
      ></span>
    );
  };

  return (
    <div className="grid">
      <div className="col-12">
        <Timeline
          value={customEvents}
          align="alternate"
          className="customized-timeline"
          marker={customizedMarker}
          content={customizedContent}
        />
      </div>
    </div>
  );
};

export default React.memo(TimeLineComponent);
