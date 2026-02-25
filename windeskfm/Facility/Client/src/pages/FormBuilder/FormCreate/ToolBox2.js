import { Card } from "primereact/card";
import { Draggable, Droppable } from "react-beautiful-dnd";
import { useTranslation } from "react-i18next";

import ITEMS from "./Items2";

// const ItemComponent = ({ type, icon }) => (
//   <Card className="toolbox mt-3">
//     {type === "spaceList" && (
//       <TreeSelect
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "contactList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "componentList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "spareList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "facilityClassificationList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "resourceList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
//       />
//     )}
//     {type === "userList" && (
//       <Dropdown
//         disabled
//         placeholder={type.toUpperCase()}
//         showIcon
//         style={{ width: "100%", border: "1px solid", opacity: "1" }}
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
        (type === "userList" && t("Users")) ||
        (type === "contactList" && t("Contacts")) ||
        (type === "spaceList" && t("Spaces")) ||
        (type === "componentList" && t("Components")) ||
        (type === "spareList" && t("Spares")) ||
        (type === "resourceList" && t("Resources")) ||
        (type === "facilityClassificationList" && t("Facility Classification"))
      }
      style={{ marginBottom: "0.3rem", color: "white", height: "3.5rem" }}
    ></Card>
  );
};

const ToolBox2 = () => {
  return (
    <Droppable droppableId="Toolbox2" isDropDisabled={true}>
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

export default ToolBox2;
