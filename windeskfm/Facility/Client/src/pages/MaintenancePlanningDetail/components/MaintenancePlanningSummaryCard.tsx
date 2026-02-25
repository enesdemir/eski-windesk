import moment from "moment";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import "../styles/MaintenancePlanningSummaryCardStyle.scss";
import useGetUsersById from "@/hooks/useGetUsers";

interface Params {
  maintenancePlanData: any;
}

export const MaintenancePlanningSummaryCard = ({ maintenancePlanData }: Params) => {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);

  let maintenanceType = maintenancePlanData?.MaintenanceType?.filter((type: any) => type.language === language);

  const responsibleTemplate = () => {

    const { data, loading } = useGetUsersById(maintenancePlanData?.responsibleUser?.[0]?.referenceId);

    if (maintenancePlanData?.responsibleUser && !maintenancePlanData?.responsibleUser?.[0]?.referenceId) return "-";

    if (!maintenancePlanData?.responsibleUser?.[0]?.referenceId) return <span>{t("Loading...")}</span>;

    if (loading) return <span> {t("Loading...")} </span>;

    const userInfo = data?.[0];
    const user =
    userInfo?.firstName && userInfo?.lastName ? `${userInfo.firstName} ${userInfo.lastName}` : userInfo?.username ? userInfo.username : "-";

    return user;
  };
  
  return (
    <div className="col-12 grid">
      <div className="col-8">
        <p className="text-xl mt-3 header">{maintenancePlanData?.name} </p>
      </div>
      <div className="col-4 grid flex justify-content-end">
        <div
          className="surface-200 font-bold border-round m-2 flex align-items-center justify-content-center"
          style={{ minWidth: "10rem", minHeight: "1rem" }}
        >
          {maintenancePlanData?.StatusConnection?.edges?.[0]?.node?.name}
        </div>
      </div>

      <div className="col-3">
        <p className="text-xs mb-2 label-header">{t("Responsible")}</p>
        <p className="label">
          {responsibleTemplate()}
        </p>
      </div>

      <div className="col-3">
        <p className="text-xs mb-2 label-header">{t("Maintenance Type")}</p>
        <p className="label">{maintenanceType?.[0].name}</p>
      </div>

      <div className="col-3">
        <p className="text-xs mb-2 label-header">{t("Period")}</p>
        <p className="label">
          {moment(maintenancePlanData?.startDate).format("DD.MM.YYYY")} -{" "}
          {moment(maintenancePlanData?.endDate).format("DD.MM.YYYY")}{" "}
        </p>
      </div>
    </div>
  );
};
