import React from "react";
import { Button } from 'primereact/button';
import jsPDF from "jspdf";
import AdobeArabicBoldBase64 from "../fonts/base64/AdobeArabicBoldBase64";
import GothamNarrowMediumBase64 from "../fonts/base64/GothamNarrowMediumBase64"; // Import the base64 encoded font
import GothamXNarrowBoldBase64 from "../fonts/base64/GothamXNarrowBoldBase64"; // Import the base64 encoded font

// Conversion function from pixels to mm
const pxToMm = (px) => px / 3.7795275591;
const pxToPt = (px) => px * 0.75; // Convert pixels to points (1px = 0.75pt)

const Controls = ({ elements, pageSize }) => {
  const handleDownload = async () => {
    const pdf = new jsPDF({
      orientation: pageSize.orientation,
      unit: "mm",
      format: [pageSize.width, pageSize.height],
    });

    // Add background color
    pdf.setFillColor(pageSize.bgColor);
    pdf.rect(0, 0, pageSize.width, pageSize.height, "F");

    // Add background image if it exists
    if (pageSize.bgImage) {
      const addBackgroundImage = (imageData) => {
        pdf.addImage(imageData, "PNG", 0, 0, pageSize.width, pageSize.height);
      };

      if (pageSize.bgImage.startsWith("data:image")) {
        // Base64 image
        addBackgroundImage(pageSize.bgImage);
      } else {
        // URL image
        const proxyUrl = "https://cors-anywhere.herokuapp.com/";
        await fetch(proxyUrl + pageSize.bgImage)
          .then((response) => response.blob())
          .then((blob) => {
            const reader = new FileReader();
            reader.onloadend = () => addBackgroundImage(reader.result);
            reader.readAsDataURL(blob);
          })
          .catch((error) => {
            console.error("Failed to load background image from URL:", pageSize.bgImage, error);
          });
      }
    }

    const addElementToPdf = (el) => {
      return new Promise((resolve) => {
        if (el.type === "text") {
          if (el.fontFamily === "Adobe Arabic Bold") {
            pdf.addFileToVFS("AdobeArabicBold.ttf", AdobeArabicBoldBase64); // Add the font to the PDF
            pdf.addFont("AdobeArabicBold.ttf", "Adobe Arabic Bold", "bold");
            pdf.setFont("Adobe Arabic Bold", "bold");
          } else if (el.fontFamily === "Gotham Narrow Medium") {
            pdf.addFileToVFS("GothamNarrow-Medium.ttf", GothamNarrowMediumBase64); // Add the font to the PDF
            pdf.addFont("GothamNarrow-Medium.ttf", "Gotham Narrow Medium", "normal");
            pdf.setFont("Gotham Narrow Medium", "normal");
          } else if (el.fontFamily === "Gotham XNarrow Bold") {
            pdf.addFileToVFS("GothamXNarrow-Bold.ttf", GothamXNarrowBoldBase64); // Add the font to the PDF
            pdf.addFont("GothamXNarrow-Bold.ttf", "Gotham XNarrow Bold", "bold");
            pdf.setFont("Gotham XNarrow Bold", "bold");
          } else {
            pdf.setFont(el.fontFamily || "helvetica", el.fontWeight || "normal");
          }
          pdf.setFontSize(pxToPt(el.fontSize)); // Convert font size from px to pt
          const textHeight = pdf.getTextDimensions(el.content).h; // Convert text height from pt to mm
          pdf.text(el.content, pxToMm(el.x), pxToMm(el.y) + textHeight);
          resolve();
        } else if (el.type === "image") {
          const addImageToPdf = (imageData) => {
            const width = pxToMm(el.width);
            const height = pxToMm(el.height);
            const x = pxToMm(el.x);
            const y = pxToMm(el.y);
            const radius = pxToMm(el.borderRadius || 0);
            const borderWidth = pxToMm(el.borderWidth || 0);

            if (radius > 0 || borderWidth > 0) {
              pdf.setDrawColor(el.borderColor || "#000000");
              pdf.setLineWidth(borderWidth);
              pdf.setLineDash(el.borderStyle === "dashed" ? [3, 3] : el.borderStyle === "dotted" ? [1, 1] : []);
              pdf.roundedRect(x, y, width, height, radius, radius, "FD");
              pdf.addImage(imageData, "PNG", x, y, width, height);
            } else {
              pdf.addImage(imageData, "PNG", x, y, width, height);
            }
            resolve();
          };

          if (el.content.startsWith("data:image")) {
            // Base64 image
            addImageToPdf(el.content);
          } else {
            // URL image
            const proxyUrl = "https://cors-anywhere.herokuapp.com/";
            fetch(proxyUrl + el.content)
              .then((response) => response.blob())
              .then((blob) => {
                const reader = new FileReader();
                reader.onloadend = () => addImageToPdf(reader.result);
                reader.readAsDataURL(blob);
              })
              .catch((error) => {
                console.error("Failed to load image from URL:", el.content, error);
                resolve();
              });
          }
        }
      });
    };

    // Sort elements by zIndex before adding them to the PDF
    const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

    for (const el of sortedElements) {
      await addElementToPdf(el);
    }

    pdf.save("document.pdf");
  };

  return (
    <Button
      label="PDF İndir"
      icon="pi pi-file-pdf"
      onClick={handleDownload}
      className="p-button-success"
    />
  );
};

export default Controls;
