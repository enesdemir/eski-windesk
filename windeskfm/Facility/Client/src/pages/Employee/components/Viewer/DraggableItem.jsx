import React from "react";
import Draggable from "react-draggable";

const DraggableItem = ({
  id,
  type,
  content,
  x,
  y,
  width,
  height,
  fontSize,
  zIndex,
  fontFamily,
  fontWeight,
  borderRadius,
  borderWidth,
  borderColor,
  borderStyle,
  onDragStop,
  onDrag,
  onStop,
  onClick,
  disabled,
  style,
}) => {
  return (
    <Draggable
      position={{ x, y }}
      onStop={(e, data) => {
        onDragStop(id, data);
        onStop(); // Ensure onStop is called correctly
      }}
      onDrag={(e, data) => onDrag(id, data)}
      disabled={disabled} // Disable dragging if disabled is true
    >
      <div style={{ position: "absolute", zIndex, ...style }} onClick={onClick}>
        {type === "text" && (
          <span style={{ fontSize: `${fontSize}px`, fontFamily, fontWeight, color: "#000" }}>{content}</span>
        )}
        {type === "image" && (
          <img
            src={content}
            alt=""
            style={{
              width,
              height,
              borderRadius: `${borderRadius}px`,
              border: `${borderWidth}px ${borderStyle} ${borderColor}`,
              "objectFit": "cover"
            }}
          />
        )}
      </div>
    </Draggable>
  );
};

export default DraggableItem;
