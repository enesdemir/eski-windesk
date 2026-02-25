import React, { useState } from "react";
import Draggable from "react-draggable";

const DraggableItem = ({ 
  id, 
  type, 
  content, 
  name, // Add name prop to detect QR codes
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
  rotation = 0, // Add rotation prop
  textAlign = "left", // Text alignment
  verticalAlign = "top", // Vertical alignment
  onDragStop, 
  onDrag, 
  onStop, 
  onClick,
  isSelected = false,
  draggable = true
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Check if this is a QR code or barcode variable
  const isQRCode = name && name.includes("{{qr}}");
  const isBarcode = name && name.includes("{{barcode}}");

  const getItemStyle = () => {
    const baseStyle = {
      position: "absolute",
      zIndex,
      cursor: draggable ? "move" : "default",
      transition: "box-shadow 0.2s ease",
      border: isSelected ? "2px solid #2563eb" : isHovered ? "1px dashed #6366f1" : "1px solid transparent",
      borderRadius: type === "image" ? "4px" : "2px",
      padding: type === "text" ? "2px 4px" : "0"
    };

    if (isSelected) {
      baseStyle.boxShadow = "0 0 0 2px rgba(37, 99, 235, 0.2), 0 4px 6px -1px rgba(0, 0, 0, 0.1)";
    } else if (isHovered) {
      baseStyle.boxShadow = "0 2px 4px rgba(0, 0, 0, 0.1)";
    }

    return baseStyle;
  };

  return (
    <Draggable
      position={{ x, y }}
      onStop={(e, data) => {
        onDragStop(id, data);
        onStop();
      }}
      onDrag={(e, data) => onDrag(id, data)}
      disabled={!draggable}
    >
      <div 
        style={getItemStyle()} 
        onClick={onClick}
        onMouseEnter={() => draggable && setIsHovered(true)}
        onMouseLeave={() => draggable && setIsHovered(false)}
      >
        {/* Rotation wrapper */}
        <div 
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: "center center",
            width: "100%",
            height: "100%"
          }}
        >
        {type === "text" && (
          <div 
            style={{ 
              width: width || "auto",
              height: height || "auto",
              fontSize: `${isNaN(fontSize) || !fontSize ? 16 : fontSize}px`, 
              fontFamily, 
              fontWeight,
              userSelect: "none",
              display: "flex",
              alignItems: verticalAlign === "middle" ? "center" : verticalAlign === "bottom" ? "flex-end" : "flex-start",
              justifyContent: textAlign === "center" ? "center" : textAlign === "right" ? "flex-end" : "flex-start",
              textAlign: textAlign,
              lineHeight: "1.4",
              wordWrap: "break-word",
              overflowWrap: "break-word",
              whiteSpace: "pre-wrap",
              overflow: "hidden",
              padding: "2px"
            }}
          >
            <span>{content}</span>
          </div>
        )}
        {type === "image" && (
          <div style={{ position: "relative", width, height }}>
            {content && content !== "/api/placeholder/100/100" && !content.startsWith("data:image/") ? (
              <img
                src={content}
                alt=""
                style={{
                  width,
                  height,
                  borderRadius: `${isNaN(borderRadius) || !borderRadius ? 0 : borderRadius}px`,
                  border: `${isNaN(borderWidth) || !borderWidth ? 0 : borderWidth}px ${borderStyle || 'solid'} ${borderColor || 'transparent'}`,
                  display: "block",
                  userSelect: "none",
                  pointerEvents: "none",
                  objectFit: "cover"
                }}
                draggable={false}
              />
            ) : content && content.startsWith("data:image/") ? (
              // QR Code, Barcode, or other data URL images
              <img
                src={content}
                alt=""
                style={{
                  width,
                  height,
                  borderRadius: `${isNaN(borderRadius) || !borderRadius ? 0 : borderRadius}px`,
                  border: `${isNaN(borderWidth) || !borderWidth ? 0 : borderWidth}px ${borderStyle || 'solid'} ${borderColor || 'transparent'}`,
                  display: "block",
                  userSelect: "none",
                  pointerEvents: "none",
                  objectFit: isQRCode || isBarcode ? "contain" : "cover",
                  backgroundColor: isQRCode || isBarcode ? "#ffffff" : "transparent"
                }}
                draggable={false}
              />
            ) : (
              // Placeholder for image, QR code, or barcode (only when no content)
              <div
                style={{
                  width,
                  height,
                  borderRadius: `${isNaN(borderRadius) || !borderRadius ? 0 : borderRadius}px`,
                  border: `${isNaN(borderWidth) || !borderWidth ? 0 : borderWidth}px ${borderStyle || 'solid'} ${borderColor || 'transparent'}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isQRCode || isBarcode ? "#ffffff" : "#f8f9fa",
                  color: "#6c757d",
                  fontSize: Math.min(width, height) * 0.15,
                  userSelect: "none",
                  pointerEvents: "none",
                  flexDirection: "column"
                }}
              >
                {isQRCode ? (
                  <div style={{ textAlign: "center" }}>
                    <i className="pi pi-qrcode" style={{ fontSize: "2em", display: "block", marginBottom: "4px" }}></i>
                    <span style={{ fontSize: "0.7em", fontWeight: "500" }}>QR Code</span>
                    <div style={{ fontSize: "0.5em", marginTop: "2px", opacity: 0.7 }}>Auto-generated</div>
                  </div>
                ) : isBarcode ? (
                  <div style={{ textAlign: "center" }}>
                    {/* Visual barcode representation */}
                    <div style={{ 
                      display: "flex", 
                      justifyContent: "center", 
                      alignItems: "flex-end",
                      marginBottom: "8px",
                      height: "30px",
                      gap: "1px"
                    }}>
                      {/* Generate visual bars */}
                      {[2, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 3, 1, 2, 1, 3, 2, 1, 3].map((height, index) => (
                        <div
                          key={index}
                          style={{
                            width: "2px",
                            height: `${height * 8}px`,
                            backgroundColor: "#000000",
                            opacity: 0.7
                          }}
                        />
                      ))}
                    </div>
                    <span style={{ fontSize: "0.7em", fontWeight: "500", color: "#495057" }}>Barcode</span>
                    <div style={{ fontSize: "0.5em", marginTop: "2px", opacity: 0.7, fontFamily: "monospace" }}>SAMPLE123</div>
                  </div>
                ) : content === "/api/placeholder/100/100" || !content ? (
                  <div style={{ textAlign: "center" }}>
                    <i className="pi pi-image" style={{ fontSize: "2em", display: "block", marginBottom: "4px" }}></i>
                    <span style={{ fontSize: "0.7em", fontWeight: "500" }}>Image</span>
                    <div style={{ fontSize: "0.5em", marginTop: "2px", opacity: 0.7 }}>Placeholder</div>
                  </div>
                ) : (
                  <div style={{ textAlign: "center" }}>
                    <i className="pi pi-exclamation-triangle" style={{ fontSize: "2em", display: "block", marginBottom: "4px", color: "#dc3545" }}></i>
                    <span style={{ fontSize: "0.7em", fontWeight: "500" }}>Failed to load</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        </div>
        
        {/* Selection indicators - only show when draggable */}
        {isSelected && draggable && (
          <>
            <div 
              style={{
                position: "absolute",
                top: "-8px",
                left: "-8px",
                width: "8px",
                height: "8px",
                backgroundColor: "#2563eb",
                borderRadius: "50%",
                border: "2px solid white",
                pointerEvents: "none"
              }}
            />
            <div 
              style={{
                position: "absolute",
                top: "-8px",
                right: "-8px",
                width: "8px",
                height: "8px",
                backgroundColor: "#2563eb",
                borderRadius: "50%",
                border: "2px solid white",
                pointerEvents: "none"
              }}
            />
            <div 
              style={{
                position: "absolute",
                bottom: "-8px",
                left: "-8px",
                width: "8px",
                height: "8px",
                backgroundColor: "#2563eb",
                borderRadius: "50%",
                border: "2px solid white",
                pointerEvents: "none"
              }}
            />
            <div 
              style={{
                position: "absolute",
                bottom: "-8px",
                right: "-8px",
                width: "8px",
                height: "8px",
                backgroundColor: "#2563eb",
                borderRadius: "50%",
                border: "2px solid white",
                pointerEvents: "none"
              }}
            />
          </>
        )}
      </div>
    </Draggable>
  );
};

export default DraggableItem;
