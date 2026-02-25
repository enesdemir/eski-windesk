import "dmn-js/dist/assets/diagram-js.css";
import "dmn-js/dist/assets/dmn-font/css/dmn.css";
import "dmn-js/dist/assets/dmn-js-decision-table-controls.css";
import "dmn-js/dist/assets/dmn-js-decision-table.css";
import "dmn-js/dist/assets/dmn-js-drd.css";
import "dmn-js/dist/assets/dmn-js-literal-expression.css";
import "dmn-js/dist/assets/dmn-js-shared.css";
import DmnJS from "dmn-js/lib/Modeler";
import { Button } from "primereact/button";
import React, { useEffect } from "react";

import TaskService from "../../../../services/tasks";

const DMNModeler = ({ getDmn, closeDialog }) => {
  const [loading, setLoading] = React.useState(false);

  useEffect(() => {
    // getDmnModeler();
    getDmn(setDmnModel);
  }, []);

  const setDmnModel = (data) => {
    dmnModeler.attachTo("#dmnCanvas");
    dmnModeler.importXML(data.dmnValue, function (err) {
      if (err) {
        console.log("error rendering", err);
      }
    });
  };

  const dmnModeler = new DmnJS({
    height: 500,
    width: "100%",
    keyboard: {
      bindTo: window,
    },
  });

  const saveButton = async () => {
    setLoading(true);
    const { xml } = await dmnModeler.saveXML({ format: true });
    TaskService.updateDmn({ taskDmn: xml })
      .then((res) => {
        console.log(res.data);
        setLoading(false);
        closeDialog();
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  };

  // const test = async () => {
  //   axios
  //     .post("http://localhost:3015/task/testTaskDecision", {
  //       params: {
  //         location: "960",
  //       },
  //     })
  //     .then((res) => {
  //       console.log(res.data);
  //       alert(JSON.stringify(res.data));
  //     });
  // };

  // const getDmnModeler = () => {
  //   axios.get("http://localhost:3015/task/getTaskDecision").then((res) => {
  //     dmnModeler.attachTo("#dmnCanvas");
  //     dmnModeler.importXML(res.data, function (err) {
  //       if (err) {
  //         console.log("error rendering", err);
  //       }
  //     });
  //   });
  // };

  return (
    <div>
      <div id="dmnCanvas" style={{ height: "100%" }}></div>
      <Button onClick={saveButton} loading={loading}>
        Save
      </Button>
      {/* <Button onClick={test}>Test</Button> */}
    </div>
  );
};

export default DMNModeler;
