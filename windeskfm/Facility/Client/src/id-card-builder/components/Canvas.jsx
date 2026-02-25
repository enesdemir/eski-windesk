import React, { useState } from "react";
import DraggableItem from "./DraggableItem";
import { mmToPx } from '../constants';

const Canvas = ({ elements, setElements, pageSize, setSelectedElement, selectedElement, zoom, showGuidelines, showGrid, draggable = true }) => {
  const [guidelines, setGuidelines] = useState({ x: null, y: null });
  const gridSize = 1; // Define the grid size for snapping

  const handleDrag = (id, data) => {
    const snappedX = Math.round(data.x / gridSize) * gridSize;
    const snappedY = Math.round(data.y / gridSize) * gridSize;
    setElements((prev) =>
      prev.map((el) =>
        el.id === id ? { ...el, x: snappedX / zoom, y: snappedY / zoom } : el
      )
    );
    setGuidelines({ x: data.x, y: data.y });
  };

  const handleStop = () => {
    setGuidelines({ x: null, y: null });
  };

  const handleCanvasClick = (e) => {
    // Only clear selection if clicking directly on the canvas, not on an element
    if (e.target === e.currentTarget) {
      setSelectedElement(null);
    }
  };

  return (
    <div className="flex justify-content-center p-4">
      <div
        className="border-round shadow-2"
        style={{
          width: `${mmToPx(pageSize.width) * zoom}px`,
          height: `${mmToPx(pageSize.height) * zoom}px`,
          border: "2px solid #dee2e6",
          position: "relative",
          overflow: "hidden",
          backgroundColor: pageSize.bgColor,
          backgroundImage: pageSize.bgImage ? `url(${pageSize.bgImage})` : 'none',
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat"
        }}
        onClick={handleCanvasClick}
      >
        {showGuidelines && guidelines.x !== null && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: `${guidelines.x}px`,
              width: "1px",
              height: "100%",
              backgroundColor: "#ef4444",
              zIndex: 9999,
              boxShadow: "0 0 4px rgba(239, 68, 68, 0.5)"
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
              backgroundColor: "#ef4444",
              zIndex: 9999,
              boxShadow: "0 0 4px rgba(239, 68, 68, 0.5)"
            }}
          />
        )}
        {elements.map((el) => (
          <DraggableItem
            key={el.id}
            id={el.id}
            type={el.type}
            content={el.content}
            name={el.name} // Add name prop for QR code detection
            x={el.x * zoom}
            y={el.y * zoom}
            width={el.width ? el.type === "text" ? `${el.width * zoom}px` : `${el.width * zoom}px` : undefined}
            height={el.height ? el.type === "text" ? `${el.height * zoom}px` : `${el.height * zoom}px` : undefined}
            fontSize={el.fontSize * zoom}
            zIndex={el.zIndex}
            fontFamily={el.fontFamily}
            fontWeight={el.fontWeight}
            borderRadius={el.borderRadius * zoom}
            borderWidth={el.borderWidth * zoom}
            borderColor={el.borderColor}
            borderStyle={el.borderStyle}
            rotation={el.rotation || 0} // Add rotation prop
            textAlign={el.textAlign || "left"} // Text alignment
            verticalAlign={el.verticalAlign || "top"} // Vertical alignment
            onDragStop={draggable ? handleDrag : () => {}}
            onDrag={draggable ? handleDrag : () => {}}
            onStop={draggable ? handleStop : () => {}}
            onClick={draggable ? () => setSelectedElement(el) : () => {}}
            isSelected={draggable && selectedElement && selectedElement.id === el.id}
            draggable={draggable}
          />
        ))}
        
        {/* Grid overlay for better visual guidance */}
        {showGrid && (
          <div 
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: 'none',
              opacity: 0.4,
              backgroundImage: `
                linear-gradient(rgba(59, 130, 246, 0.8) 1px, transparent 1px),
                linear-gradient(90deg, rgba(59, 130, 246, 0.8) 1px, transparent 1px)
              `,
              backgroundSize: `${10 * zoom}px ${10 * zoom}px`,
              transition: 'opacity 0.3s ease',
              zIndex: 1
            }}
          />
        )}
        
        {/* Canvas overlay with subtle grid pattern */}
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: 'none',
            opacity: showGuidelines ? 0.1 : 0,
            backgroundImage: `
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${10 * zoom}px ${10 * zoom}px`,
            transition: 'opacity 0.3s ease',
            zIndex: 1
          }}
        />
      </div>
    </div>
  );
};

export default Canvas;
