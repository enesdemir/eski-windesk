import React, { useEffect, useRef, useState, useCallback } from "react";
import env from "@env";

interface FloatingOverlayContentProps {
  onSizeChange?: (width: number, height: number) => void;
}

export const FloatingOverlayContent: React.FC<FloatingOverlayContentProps> = ({ onSizeChange }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [iframeSize, setIframeSize] = useState({ width: 400, height: 600 });

  // Memoize the onSizeChange callback to prevent unnecessary re-renders
  const handleSizeChange = useCallback((width: number, height: number) => {
    onSizeChange?.(width, height);
  }, [onSizeChange]);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    const handleLoad = () => {
      try {
        // Try to get the content dimensions from the iframe
        const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
        if (iframeDoc) {
          const body = iframeDoc.body;
          const html = iframeDoc.documentElement;

          const height = Math.max(
            body?.scrollHeight || 0,
            body?.offsetHeight || 0,
            html?.clientHeight || 0,
            html?.scrollHeight || 0,
            html?.offsetHeight || 0,
          );

          const width = Math.max(
            body?.scrollWidth || 0,
            body?.offsetWidth || 0,
            html?.clientWidth || 0,
            html?.scrollWidth || 0,
            html?.offsetWidth || 0,
          );

          // Set reasonable limits
          const finalWidth = Math.min(Math.max(width || 400, 300), 800);
          const finalHeight = Math.min(Math.max(height || 600, 400), 800);

          setIframeSize({ width: finalWidth, height: finalHeight });
          handleSizeChange(finalWidth, finalHeight);
        }
      } catch (error) {
        // Cross-origin restrictions - use default size
        console.log("Cannot access iframe content due to cross-origin restrictions, using default size");
        setIframeSize({ width: 400, height: 600 });
        handleSizeChange(400, 600);
      }
    };

    iframe.addEventListener("load", handleLoad);

    // Set initial size only once
    const currentSize = { width: 400, height: 600 };
    setIframeSize(currentSize);
    handleSizeChange(currentSize.width, currentSize.height);

    return () => {
      iframe.removeEventListener("load", handleLoad);
    };
  }, []); // Remove onSizeChange from dependencies

  return (
    <div className="floating-overlay-iframe-container">
      <iframe
        ref={iframeRef}
        allow="camera;microphone"
        width={iframeSize.width}
        height={iframeSize.height}
        src={env.VITE_API_KAREL_LOGIN_URL}
        id="frmCallCenter"
        style={{ display: 'block' }}
      ></iframe>
      <script type="text/javascript" src={env.VITE_API_KAREL_JS_URL}>
        {" "}
      </script>
    </div>
  );
};
