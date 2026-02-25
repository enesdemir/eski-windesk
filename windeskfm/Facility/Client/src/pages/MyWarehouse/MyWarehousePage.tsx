import { useTranslation } from "react-i18next";
import { useAppSelector } from "../../app/hook";
import { useEffect, useState } from "react";
import { ProgressSpinner } from "primereact/progressspinner";

import { MyWarehouseTable } from "./components/MyWarehouseTable";

const MyWarehousePage = () => {
  const [spinner, setSpinner] = useState(true);
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);

  const myWarehouseMaterial = [
    {
      name: "hvac1",
      id: "1",
      amount: "100",
    },
    {
      name: "hvac2",
      id: "1",
      amount: "100",
    },
    {
      name: "hvac3",
      id: "1",
      amount: "100",
    },
  ];
  useEffect(() => {
    myWarehouseMaterial && setSpinner(false);
  }, []);

  return spinner ? (
    <div className="form-spinner">
      <ProgressSpinner />
    </div>
  ) : (
    <div className="container">
      <h1>{t("My Inventory")}</h1>
      <div className="card">
        <MyWarehouseTable />
      </div>
    </div>
  );
};

export default MyWarehousePage;
