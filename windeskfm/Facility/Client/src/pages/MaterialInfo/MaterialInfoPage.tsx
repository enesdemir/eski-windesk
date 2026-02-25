import { useTranslation } from "react-i18next";

import { MaterialInfoTable } from "./components/MaterialInfoTable";

const MaterialInfoPage = () => {
  const { t } = useTranslation(["common"]);

  return (
    <>
      <MaterialInfoTable />
    </>
  );
};

export default MaterialInfoPage;
