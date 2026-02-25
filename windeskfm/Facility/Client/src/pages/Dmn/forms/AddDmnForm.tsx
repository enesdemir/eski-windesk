import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";

import useAddDmnForm from "../hooks/useAddDmnForm";

interface Params {
  addDia: boolean;
  setAddDia: (value: boolean) => void;
  createDmn: (data: any) => void;
}

const AddDmnForm = ({ createDmn, setAddDia, addDia }: Params) => {
  const { t, register, handleSubmit, onSubmit, errors } = useAddDmnForm(createDmn, addDia);

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Add")} icon="pi pi-check" onClick={() => handleSubmit(onSubmit)()} autoFocus />
      </div>
    );
  };

  return (
    <form>
      <Dialog
        header={t("Add Item")}
        visible={addDia}
        style={{ width: "80vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddDia(false);
        }}
      >
        <TabView>
          <TabPanel header={t("Form")}>
            <div className="formgrid grid">
              <div className="field col-12">
                <h5 className="required" style={{ marginBottom: "0.5em" }}>
                  {t("Name")}
                </h5>
                <InputText autoComplete="off" {...register("name")} style={{ width: "100%" }} />
                <p style={{ color: "red" }}>{errors.name?.message}</p>
              </div>
            </div>
          </TabPanel>
        </TabView>
      </Dialog>
    </form>
  );
};

export default AddDmnForm;
