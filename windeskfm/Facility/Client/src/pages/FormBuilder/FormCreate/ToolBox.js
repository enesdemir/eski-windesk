import { Card } from "primereact/card";
import React from "react";
import { Draggable, Droppable } from "react-beautiful-dnd";
import { useTranslation } from "react-i18next";

import ITEMS from "./Items";

// const ItemComponent = ({ type, icon }) => (
//   <Card className="toolbox mt-3">
//     {type === "text" && (
//       <InputText
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "numberFloat" && (
//       <InputText
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "numberInteger" && (
//       <InputText
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "textarea" && (
//       <InputTextarea
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{
//           width: "100%",
//           borderColor: "black",
//           resize: "none",
//           opacity: "1",
//         }}
//       />
//     )}
//     {type === "dropdown" && (
//       <Dropdown
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "dropdown-multiselect" && (
//       <Dropdown
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "radiobutton" && (
//       <>
//         <RadioButton
//           className="toolbox-field"
//           disabled
//           style={{ opacity: "1" }}
//           // style={{ border: "1px solid", borderRadius: "50%" }}
//         />
//         <span className="ml-2">{type.toUpperCase()}</span>
//       </>
//     )}
//     {type === "checkbox" && (
//       <>
//         <Checkbox
//           className="toolbox-field"
//           value={type}
//           disabled
//           style={{ opacity: "1" }}
//           // style={{ border: "1px solid" }}
//         />
//         <span className="ml-2">{type.toUpperCase()}</span>
//       </>
//     )}
//     {type === "multicheckbox" && (
//       <>
//         <Checkbox
//           className="toolbox-field"
//           value={type}
//           disabled
//           style={{ opacity: "1" }}
//           // style={{ border: "1px solid" }}
//         />
//         <span className="ml-2">{type.toUpperCase()}</span>
//       </>
//     )}
//     {type === "date" && (
//       <Calendar
//         className="toolbox-field"
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "price" && (
//       <InputText
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//     {type === "time" && (
//       <InputText
//         className="toolbox-field"
//         placeholder={type.toUpperCase()}
//         disabled
//         style={{ width: "100%", borderColor: "black", opacity: "1" }}
//       />
//     )}
//   </Card>
// );

const ItemComponent = ({ type, icon }) => {
  const { t } = useTranslation(["common"]);
  return (
    <Card
      className="toolbox"
      title={
        (type === "text" && t("Short Text")) ||
        (type === "textarea" && t("Long Text")) ||
        (type === "numberInteger" && t("Integer")) ||
        (type === "numberFloat" && t("Decimal Number")) ||
        (type === "dropdown" && t("DropDown")) ||
        (type === "dropdown-multiselect" && t("DropDown Multiselect")) ||
        (type === "radiobutton" && t("Radio Button")) ||
        (type === "checkbox" && t("CheckBox")) ||
        (type === "multicheckbox" && t("Multi-CheckBox")) ||
        (type === "date" && t("Date")) ||
        (type === "time" && t("Time")) ||
        (type === "price" && t("Price"))
      }
      style={{ marginBottom: "0.3rem", color: "white", height:"3.5rem" }}
    ></Card>
  );
};

const ToolBox = () => {
  return (
    <Droppable droppableId="Toolbox" isDropDisabled={true}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          isDraggingOver={snapshot.isDraggingOver}
          style={{ overflow: "auto", height: "80vh" }}
        >
          {ITEMS.map((item, index) => (
            <Draggable key={item.type} draggableId={item.type} index={index}>
              {(provided, snapshot) => (
                <>
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    isDragging={snapshot.isDragging}
                  >
                    <ItemComponent type={item.type} icon={item.icon} />
                  </div>

                  {snapshot.isDragging && <ItemComponent type={item.type} icon={item.icon} />}
                </>
              )}
            </Draggable>
          ))}
        </div>
      )}
    </Droppable>
  );
};

export default ToolBox;
