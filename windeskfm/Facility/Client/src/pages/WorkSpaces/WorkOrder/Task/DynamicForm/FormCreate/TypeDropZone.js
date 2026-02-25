import React from "react";
import { Droppable } from "react-beautiful-dnd";
import DraggableItem from "../../../../../FormBuilder/FormCreate/DraggableItem";
import SpaceField from "./TypeFormFields/FacilityFields/SpaceField/SpaceField";
import ComponentField from "./TypeFormFields/FacilityFields/ComponentField/ComponentField";
import TextField from "./TypeFormFields/MasterFields/TextField/TextField";
import TextAreaField from "./TypeFormFields/MasterFields/TextAreaField/TextAreaField";
import DropDownField from "./TypeFormFields/MasterFields/DropDownField/DropDownField";
import RadioButtonField from "./TypeFormFields/MasterFields/RadioButtonField/RadioButtonField";
import CheckBoxField from "./TypeFormFields/MasterFields/CheckBoxField/CheckBoxField";
import DateField from "./TypeFormFields/MasterFields/DateField/DateField";
import PriceField from "./TypeFormFields/CustomFields/PriceField/PriceField";
import NumberFloatField from "./TypeFormFields/MasterFields/NumberFloatField/NumberFloatField";
import NumberIntegerField from "./TypeFormFields/MasterFields/NumberIntegerField/NumberIntegerField";
import TimeField from "./TypeFormFields/CustomFields/TimeField/TimeField";
import FacilityClassificationField from "./TypeFormFields/FacilityFields/FacilityClassificationField/FacilityClassificationField";
import CheckBoxMultipleField from "./TypeFormFields/MasterFields/CheckBoxMultipleField/CheckBoxMultipleField";
import DropDownMultipleField from "./TypeFormFields/MasterFields/DropDownMultipleField/DropDownMultipleField";
import SpareField from "./TypeFormFields/FacilityFields/SpareField/SpareField";
import ResourceField from "./TypeFormFields/FacilityFields/ResourceField/ResourceField";
import ContactField from "./TypeFormFields/FacilityFields/ContactField/ContactField";

const TypeDropZone = (props) => {
  const [hoverdCompId, sethoverdCompId] = React.useState(null);

  const renderItem = (item, index) => {
    switch (item.type) {
      case "text":
        return (
          <TextField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "numberFloat":
        return (
          <NumberFloatField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "numberInteger":
        return (
          <NumberIntegerField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "textarea":
        return (
          <TextAreaField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "dropdown":
        return (
          <DropDownField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
        case "dropdown-multiselect":
        return (
          <DropDownMultipleField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "radiobutton":
        return (
          <RadioButtonField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "checkbox":
        return (
          <CheckBoxField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
        case "multicheckbox":
        return (
          <CheckBoxMultipleField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "date":
        return (
          <DateField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "price":
        return (
          <PriceField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "time":
        return (
          <TimeField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "spaceList":
        return (
          <SpaceField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "contactList":
        return (
          <ContactField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "componentList":
        return (
          <ComponentField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
        case "spareList":
        return (
          <SpareField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      case "facilityClassificationList":
        return (
          <FacilityClassificationField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
        case "resourceList":
        return (
          <ResourceField
            item={item}
            index={index}
            setItems={props.setItems}
            items={props.items}
          />
        );
      default:
        break;
    }
  };

  const toggleHover = (e, item) => {
    sethoverdCompId(item.key);
  };
  return (
    <div>
      <Droppable droppableId={props.droppableId}>
        {(provided, snapshot) => (
          <div
            style={{
              minHeight: "64vh",
              backgroundColor: snapshot.isDraggingOver ? "#f5f5f5" : "",
            }}
            ref={provided.innerRef}
            isDraggingOver={snapshot.isDraggingOver}
          >
            {props.items.length > 0
              ? props.items.map((item, index) => (
                  <DraggableItem
                    key={"di" + index}
                    item={item}
                    index={index}
                    hoverdCompId={hoverdCompId}
                    renderItem={renderItem}
                    toggleHover={toggleHover}
                  />
                ))
              : !snapshot.isDraggingOver && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      minHeight: "64vh",
                    }}
                  >
                    <p>Drop items here</p>
                  </div>
                )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default TypeDropZone;
