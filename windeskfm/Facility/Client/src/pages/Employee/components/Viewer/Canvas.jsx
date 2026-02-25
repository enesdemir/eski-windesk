import React, { useState } from "react";
import DraggableItem from "./DraggableItem";

// Conversion function from mm to pixels
const mmToPx = (mm) => mm * 3.7795275591;

const Canvas = ({ elements, setElements, pageSize, setSelectedElement, zoom, showGuidelines, draggable }) => {
  const [guidelines, setGuidelines] = useState({ x: null, y: null });
  const gridSize = 1; // Define the grid size for snapping

  const handleDrag = (id, data) => {
    const snappedX = Math.round(data.x / gridSize) * gridSize;
    const snappedY = Math.round(data.y / gridSize) * gridSize;
    setElements((prev) => prev.map((el) => (el.id === id ? { ...el, x: snappedX / zoom, y: snappedY / zoom } : el)));
    setGuidelines({ x: data.x, y: data.y });
  };

  const handleStop = () => {
    setGuidelines({ x: null, y: null });
  };

  return (
    <div
      style={{
        width: `${mmToPx(pageSize.width) * zoom}px`,
        height: `${mmToPx(pageSize.height) * zoom}px`,
        border: "1px solid black",
        position: "relative",
        overflow: "hidden",
        backgroundColor: pageSize.bgColor,
        backgroundImage: `url(${pageSize.bgImage})`,
        backgroundSize: "cover",
      }}
    >
      {showGuidelines && guidelines.x !== null && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: `${guidelines.x}px`,
            width: "1px",
            height: "100%",
            backgroundColor: "red",
            zIndex: 9999,
          }}
        />
      )}
      {showGuidelines && guidelines.y !== null && (
        <div
          style={{
            position: "absolute",
            top: `${guidelines.y}px`,
            left: 0,
            width: "100%",
            height: "1px",
            backgroundColor: "red",
            zIndex: 9999,
          }}
        />
      )}
      {elements.map((el) => (
        <DraggableItem
          key={el.id}
          id={el.id}
          type={el.type}
          content={el.content}
          x={el.x * zoom}
          y={el.y * zoom + (el.type === "text" ? zoom * el.fontSize - el.fontSize : 0)}
          width={el.width ? `${el.width * zoom}px` : undefined}
          height={el.height ? `${el.height * zoom}px` : undefined}
          fontSize={el.fontSize * zoom}
          zIndex={el.zIndex}
          fontFamily={el.fontFamily}
          fontWeight={el.fontWeight}
          borderRadius={el.borderRadius * zoom}
          borderWidth={el.borderWidth * zoom}
          borderColor={el.borderColor}
          borderStyle={el.borderStyle}
          onDragStop={handleDrag}
          onDrag={handleDrag}
          onStop={handleStop}
          onClick={() => setSelectedElement(el)}
          disabled={!draggable} // Disable dragging if draggable is false
          style={{ transform: `translate(${el.x * zoom}px, ${el.y * zoom}px)` }} // Adjust position based on zoom
        />
      ))}
    </div>
  );
};

export default Canvas;
