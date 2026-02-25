import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "primereact/button";
import "./FloatingButton.css";

interface FloatingButtonProps {
  onToggle?: (isOpen: boolean) => void;
  children?: React.ReactNode;
  buttonIcon?: string;
  buttonLabel?: string;
  keepContentMounted?: boolean; // Yeni prop
}

export const FloatingButton: React.FC<FloatingButtonProps> = ({
  onToggle,
  children,
  buttonIcon = "pi pi-plus",
  buttonLabel = "",
  keepContentMounted = false, // Varsayılan olarak false
}) => {
  // Load position from localStorage or use default
  const getInitialPosition = () => {
    try {
      const saved = localStorage.getItem('floatingButtonPosition');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Validate position is within current viewport
        const maxX = window.innerWidth - 80;
        const maxY = window.innerHeight - 80;
        return {
          x: Math.max(0, Math.min(parsed.x, maxX)),
          y: Math.max(0, Math.min(parsed.y, maxY))
        };
      }
    } catch (error) {
      console.error('Error loading floating button position:', error);
    }
    return { x: window.innerWidth - 80, y: window.innerHeight - 80 };
  };

  const [isOpen, setIsOpen] = useState(true);
  const [position, setPosition] = useState(getInitialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasDragged, setHasDragged] = useState(false);
  const [clickStart, setClickStart] = useState({ x: 0, y: 0 });
  const [overlaySize, setOverlaySize] = useState({ width: 400, height: 600 });
  const buttonRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Save position to localStorage
  const savePosition = (newPosition: { x: number; y: number }) => {
    try {
      localStorage.setItem('floatingButtonPosition', JSON.stringify(newPosition));
    } catch (error) {
      console.error('Error saving floating button position:', error);
    }
  };

  // Handle overlay size changes
  const handleOverlaySizeChange = useCallback((width: number, height: number) => {
    setOverlaySize({ width, height });
  }, []);

  // Handle mouse events for dragging
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    
    setIsDragging(true);
    setHasDragged(false);
    setClickStart({ x: e.clientX, y: e.clientY });
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;

    // Check if we've moved enough to consider it a drag (threshold of 5px)
    const dragDistance = Math.sqrt(
      Math.pow(e.clientX - clickStart.x, 2) + Math.pow(e.clientY - clickStart.y, 2)
    );
    
    if (dragDistance > 5) {
      setHasDragged(true);
    }
    
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;

    // Keep button within viewport bounds
    const maxX = window.innerWidth - 60;
    const maxY = window.innerHeight - 60;
    
    const newPosition = {
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    };
    
    setPosition(newPosition);
  };

  const handleMouseUp = () => {
    if (hasDragged) {
      // Save position to localStorage after drag
      savePosition(position);
    }
    setIsDragging(false);
  };

  // Handle touch events for mobile dragging
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    
    const touch = e.touches[0];
    setIsDragging(true);
    setHasDragged(false);
    setClickStart({ x: touch.clientX, y: touch.clientY });
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y,
    });
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    
    const touch = e.touches[0];
    
    // Check if we've moved enough to consider it a drag (threshold of 5px)
    const dragDistance = Math.sqrt(
      Math.pow(touch.clientX - clickStart.x, 2) + Math.pow(touch.clientY - clickStart.y, 2)
    );
    
    if (dragDistance > 5) {
      setHasDragged(true);
    }
    
    const newX = touch.clientX - dragStart.x;
    const newY = touch.clientY - dragStart.y;

    const maxX = window.innerWidth - 60;
    const maxY = window.innerHeight - 60;
    
    const newPosition = {
      x: Math.max(0, Math.min(newX, maxX)),
      y: Math.max(0, Math.min(newY, maxY)),
    };
    
    setPosition(newPosition);
  };

  const handleTouchEnd = () => {
    if (hasDragged) {
      // Save position to localStorage after drag
      savePosition(position);
    }
    setIsDragging(false);
  };

  // Add event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.addEventListener("touchmove", handleTouchMove, { passive: false });
      document.addEventListener("touchend", handleTouchEnd);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [isDragging, dragStart, clickStart, hasDragged, position]);

  // Handle window resize to keep button in bounds
  useEffect(() => {
    const handleResize = () => {
      const maxX = window.innerWidth - 80;
      const maxY = window.innerHeight - 80;
      const newPosition = {
        x: Math.max(0, Math.min(position.x, maxX)),
        y: Math.max(0, Math.min(position.y, maxY))
      };
      
      if (newPosition.x !== position.x || newPosition.y !== position.y) {
        setPosition(newPosition);
        savePosition(newPosition);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [position]);

  // Handle button click
  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    console.log("Button clicked, hasDragged:", hasDragged, "isDragging:", isDragging);
    
    // Only toggle if we haven't dragged
    if (!hasDragged && !isDragging) {
      const newIsOpen = !isOpen;
      console.log("Toggling overlay:", newIsOpen);
      setIsOpen(newIsOpen);
      onToggle?.(newIsOpen);
    }
    
    // Reset drag state after handling click
    setHasDragged(false);
  };

  // Close overlay when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        isOpen &&
        buttonRef.current &&
        overlayRef.current &&
        !buttonRef.current.contains(e.target as Node) &&
        !overlayRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        onToggle?.(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onToggle]);

  // Calculate overlay position
  const getOverlayPosition = () => {
    const overlayWidth = overlaySize.width + 40; // Add padding
    const overlayHeight = overlaySize.height + 40; // Add padding
    const buttonSize = 60;
    
    let overlayX = position.x;
    let overlayY = position.y + buttonSize + 10;

    // Adjust horizontal position if overlay would go off screen
    if (overlayX + overlayWidth > window.innerWidth) {
      overlayX = window.innerWidth - overlayWidth - 10;
    }
    if (overlayX < 10) {
      overlayX = 10;
    }

    // Adjust vertical position if overlay would go off screen
    if (overlayY + overlayHeight > window.innerHeight) {
      overlayY = position.y - overlayHeight - 10;
    }
    if (overlayY < 10) {
      overlayY = 10;
    }

    return { x: overlayX, y: overlayY };
  };

  const overlayPosition = getOverlayPosition();

  return (
    <>
      {/* Floating Button */}
      <div
        ref={buttonRef}
        className={`floating-button ${isDragging ? "dragging" : ""} ${isOpen ? "open" : ""}`}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onClick={handleButtonClick}
      >
        <Button
          icon={buttonIcon}
          label={buttonLabel}
          rounded
          className="floating-btn"
          style={{ pointerEvents: 'none' }}
        />
      </div>

      {/* Overlay */}
      {(isOpen || keepContentMounted) && (
        <div
          ref={overlayRef}
          className="floating-overlay"
          style={{
            left: `${overlayPosition.x}px`,
            top: `${overlayPosition.y}px`,
            width: `${overlaySize.width + 40}px`,
            height: `${overlaySize.height + 40}px`,
            display: isOpen ? 'block' : 'none', // Gizle/göster
          }}
        >
          <div className="floating-overlay-content">
            {React.isValidElement(children) 
              ? React.cloneElement(children as React.ReactElement<any>, { 
                  onSizeChange: handleOverlaySizeChange 
                })
              : children || (
                <div className="default-overlay-content">
                  <h3>Floating Overlay</h3>
                  <p>This is the default content. You can pass custom content as children.</p>
                </div>
              )}
          </div>
        </div>
      )}
    </>
  );
};