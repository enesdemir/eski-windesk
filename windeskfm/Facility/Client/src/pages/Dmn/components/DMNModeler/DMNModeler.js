import "dmn-js/dist/assets/diagram-js.css";
import "dmn-js/dist/assets/dmn-font/css/dmn.css";
import "dmn-js/dist/assets/dmn-js-decision-table-controls.css";
import "dmn-js/dist/assets/dmn-js-decision-table.css";
import "dmn-js/dist/assets/dmn-js-drd.css";
import "dmn-js/dist/assets/dmn-js-literal-expression.css";
import "dmn-js/dist/assets/dmn-js-shared.css";
import DmnJS from "dmn-js/lib/Modeler";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import React, { useEffect } from "react";

const DMNModeler = ({ saveDmn, dmnValue, closeDialog, dmnDia, t }) => {
  const [loading, setLoading] = React.useState(false);
  const [xmlTemp, setXmlTemp] = React.useState("");
  useEffect(() => {
    setLoading(false);
    setXmlTemp("");
  }, [dmnDia]);

  const dmnModeler = new DmnJS({
    height: 500,
    width: "100%",
    keyboard: {
      bindTo: window,
    },
  });

  const saveButton = async () => {
    setLoading(true);
    let xmlData = "";
    if (xmlTemp) {
      xmlData = xmlTemp;
    } else {
      const { xml } = await dmnModeler.saveXML({ format: true });
      xmlData = xml;
      setXmlTemp(xml);
    }
    saveDmn(
      xmlData,
      () => {
        setLoading(false);
        closeDialog();
      },
      () => {
        setLoading(false);
      },
    );
  };

  return (
    <Dialog
      header={t("DMN")}
      visible={dmnDia}
      style={{ width: "60vw" }}
      onHide={() => {
        closeDialog();
        // document.body.classList.remove("p-overflow-hidden");
      }}
      blockScroll={true}
      footer={
        <div>
          <Button
            label={t("Cancel")}
            icon="pi pi-times"
            className="p-button-text"
            onClick={() => {
              closeDialog();
              // document.body.classList.remove("p-overflow-hidden");
            }}
          />
          <Button
            label={t("Save")}
            icon="pi pi-check"
            className="p-button-text"
            onClick={saveButton}
            loading={loading}
          />
        </div>
      }
    >
      <div>
        <DMNModelerContent dmnModeler={dmnModeler} dmnValue={dmnValue} />
      </div>
    </Dialog>
  );
};

const DMNModelerContent = ({ dmnValue, dmnModeler }) => {
  const dmnRef = React.useRef(null);

  useEffect(() => {
    setDmnModel();
  }, []);

  const setDmnModel = () => {
    if (dmnRef.current) {
      dmnRef.current.innerHTML = "";
    }
    dmnModeler.attachTo("#dmnCanvas");
    dmnModeler.importXML(dmnValue, function (err) {
      if (err) {
        console.log("error rendering", err);
      }
    });
  };
  return <div ref={dmnRef} id="dmnCanvas" style={{ height: "100%" }}></div>;
};

export default DMNModeler;
