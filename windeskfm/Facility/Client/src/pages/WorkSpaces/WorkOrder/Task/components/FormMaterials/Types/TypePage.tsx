import { useTranslation } from "react-i18next";
import { TypeTable } from "./TypeTable";
import { Dialog } from "primereact/dialog";

interface Params {
  showTypes: boolean;
  setShowTypes: React.Dispatch<React.SetStateAction<boolean>>;
}

const TypePage = ({showTypes,setShowTypes}:Params) => {
  const { t } = useTranslation(["common"]);

  return (
    <div className="container">
      <Dialog
        header="Types"
        visible={showTypes}
        position={"center"}
        modal
        style={{ minWidth:"90%", minHeight: "100vh" }}
        onHide={() => setShowTypes(false)}
        draggable={false}
        resizable={false}
        blockScroll={true}
      >
      <div className="card">
        <TypeTable />
      </div>
      </Dialog>
    </div>
  );
};

export default TypePage;