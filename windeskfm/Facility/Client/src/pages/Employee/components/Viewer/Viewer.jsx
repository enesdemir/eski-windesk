import React, { useEffect, useState } from "react";
import Canvas from "./Canvas";
import jsPDF from "jspdf";
import AdobeArabicBoldBase64 from "./fonts/base64/AdobeArabicBoldBase64";
import GothamNarrowMediumBase64 from "./fonts/base64/GothamNarrowMediumBase64";
import GothamXNarrowBoldBase64 from "./fonts/base64/GothamXNarrowBoldBase64";
// import elementsJson from "./elements.json";
import { Button } from "primereact/button";
import QRCode from "qrcode";
import { generateEmployeeBarcode } from '../../../../id-card-builder/utils/barcodeGenerator';
import ImageProcessingService from "@services/image-processing";
import useToast from "@/hooks/useToast";

// let elements = elementsJson.elements;
// let pageSize = elementsJson.pageSize;

// Conversion function from pixels to mm
const pxToMm = (px) => px / 3.7795275591;
const pxToPt = (px) => px * 0.75; // Convert pixels to points (1px = 0.75pt)

function Viewer({ employeeData, elements, pageSize }) {
  const { toast } = useToast();
  const [isPrinting, setIsPrinting] = useState(false);
 
  useEffect(() => {
    const _elementsData = elements.reduce((acc, el) => {
      if (el.type === "text") {
        acc[el.content.replace("{{", "").replace("}}", "")] = el.content;
      } else if (el.type === "image") {
        acc[el.name.replace("{{", "").replace("}}", "")] = el.content;
      }
      return acc;
    }, {});
    console.log(employeeData);
    console.log(_elementsData);
    _elementsData["name"] = employeeData.firstName + " " + employeeData.lastName;
    _elementsData["name_ar"] = employeeData.firstName_ar + " " + employeeData.lastName_ar;
    _elementsData["title"] = employeeData.jobTitle;
    _elementsData["title_ar"] = employeeData.jobTitle_ar;
    _elementsData["pid"] = employeeData.pid;
    _elementsData["profil"] = employeeData.imageOfEmployee?.[0]?.url;

    // Generate QR code for pid
    QRCode.toDataURL(_elementsData["pid"], { errorCorrectionLevel: "H", color: { dark: "#000000", light: "#0000" } }, (err, url) => {
      if (err) {
        console.error(err);
        return;
      }
      _elementsData["qr"] = url;

      // Generate barcode for pid
      const barcodeElements = elements.filter(el => el.name && el.name.includes('{{barcode}}'));
      if (barcodeElements.length > 0) {
        const barcodeElement = barcodeElements[0];
        const barcodeOptions = {
          width: barcodeElement.barcodeWidth || 1,
          height: barcodeElement.barcodeHeight || 50,
          fontSize: barcodeElement.barcodeFontSize || 10,
          margin: barcodeElement.barcodeMargin || 4
        };
        _elementsData["barcode"] = generateEmployeeBarcode(_elementsData["pid"], barcodeOptions);
      } else {
        _elementsData["barcode"] = generateEmployeeBarcode(_elementsData["pid"]);
      }

      setElementsData(_elementsData);
    });
  }, []);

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
        try {
          const dataUrl = await ImageProcessingService.getOriginalImage(pageSize.bgImage);
          addBackgroundImage(dataUrl);
        } catch (error) {
          console.error("Failed to load background image from URL:", pageSize.bgImage, error);
          toast?.current?.show({
            severity: "error",
            summary: "Error",
            detail: "Failed to load background image (probably due to down server)",
          });
        }
      }
    }

    const addElementToPdf = (el) => {
      console.log(el);
      return new Promise(async (resolve) => {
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
          let _content = el.content || " ";
          if (typeof _content != "string") {
            _content = _content.toString();
          }

          const textHeight = pdf.getTextDimensions(_content).h; // Get text height in pt
          pdf.text(_content, pxToMm(el.x), pxToMm(el.y) + pxToMm(el.fontSize) + textHeight / 3); // Adjust y-coordinate
          resolve();
        } else if (el.type === "image") {
          const addImageToPdf = (imageData) => {
            const width = el.width;
            const height = el.height;
            const x = pxToMm(el.x);
            const y = pxToMm(el.y);
            pdf.addImage(imageData, "PNG", x, y, pxToMm(width), pxToMm(height));
            resolve();
          };

          if (el.content.startsWith("data:image")) {
            // Base64 image
            addImageToPdf(el.content);
          } else {
            // URL image

            try {
              const dataUrl = await ImageProcessingService.getRoundedImage(el.content, el.borderRadius, el.width, el.height);
              console.log("Rounded Data URL:", dataUrl);
              addImageToPdf(dataUrl); // PDF'e yuvarlatılmış resmi ekle
            } catch (error) {
              console.error("Resim alınamadı:", error);
              toast?.current?.show({
                severity: "error",
                summary: "Error",
                detail: "Failed to load image (probably due to down server)",
              });

            }
          }
        }
      });
    };

    let _elements = Object.keys(elementsData).length
      ? elements.map((el) => {
        if (el.type === "text") {
          return {
            ...el,
            content: elementsData[el.content.replace("{{", "").replace("}}", "")],
          };
        } else if (el.type === "image") {
          return {
            ...el,
            content: elementsData[el.name.replace("{{", "").replace("}}", "")],
          };
        }
        return el;
      })
      : elements;

    // Sort elements by zIndex before adding them to the PDF
    const sortedElements = [..._elements].sort((a, b) => a.zIndex - b.zIndex);

    for (const el of sortedElements) {
      await addElementToPdf(el);
    }

    pdf.save("document.pdf");
  };

  const [elementsData, setElementsData] = useState({});


  const handlePrint = async () => {
    try {
      setIsPrinting(true); // 🔹 Loading başlat

      const pdf = new jsPDF({
        orientation: pageSize.orientation,
        unit: "mm",
        format: [pageSize.width, pageSize.height],
      });

      // 🔹 Arka plan rengi
      pdf.setFillColor(pageSize.bgColor);
      pdf.rect(0, 0, pageSize.width, pageSize.height, "F");

      // 🔹 Arka plan görseli
      if (pageSize.bgImage) {
        const addBackgroundImage = (imageData) => {
          pdf.addImage(imageData, "PNG", 0, 0, pageSize.width, pageSize.height);
        };

        if (pageSize.bgImage.startsWith("data:image")) {
          addBackgroundImage(pageSize.bgImage);
        } else {
          try {
            const dataUrl = await ImageProcessingService.getOriginalImage(pageSize.bgImage);
            addBackgroundImage(dataUrl);
          } catch (error) {
            console.error("Failed to load background image:", error);
            toast?.current?.show({
              severity: "error",
              summary: "Error",
              detail: "Failed to load background image",
            });
          }
        }
      }

      // 🔹 Elemanları PDF'e ekleme fonksiyonu
      const addElementToPdf = (el) =>
        new Promise(async (resolve) => {
          if (el.type === "text") {
            if (el.fontFamily === "Adobe Arabic Bold") {
              pdf.addFileToVFS("AdobeArabicBold.ttf", AdobeArabicBoldBase64);
              pdf.addFont("AdobeArabicBold.ttf", "Adobe Arabic Bold", "bold");
              pdf.setFont("Adobe Arabic Bold", "bold");
            } else if (el.fontFamily === "Gotham Narrow Medium") {
              pdf.addFileToVFS("GothamNarrow-Medium.ttf", GothamNarrowMediumBase64);
              pdf.addFont("GothamNarrow-Medium.ttf", "Gotham Narrow Medium", "normal");
              pdf.setFont("Gotham Narrow Medium", "normal");
            } else if (el.fontFamily === "Gotham XNarrow Bold") {
              pdf.addFileToVFS("GothamXNarrow-Bold.ttf", GothamXNarrowBoldBase64);
              pdf.addFont("GothamXNarrow-Bold.ttf", "Gotham XNarrow Bold", "bold");
              pdf.setFont("Gotham XNarrow Bold", "bold");
            } else {
              pdf.setFont(el.fontFamily || "helvetica", el.fontWeight || "normal");
            }

            pdf.setFontSize(pxToPt(el.fontSize));

            let _content = el.content || " ";
            if (typeof _content !== "string") _content = _content.toString();

            const textHeight = pdf.getTextDimensions(_content).h;
            pdf.text(_content, pxToMm(el.x), pxToMm(el.y) + pxToMm(el.fontSize) + textHeight / 3);
            resolve();
          } else if (el.type === "image") {
            const addImageToPdf = (imageData) => {
              pdf.addImage(
                imageData,
                "PNG",
                pxToMm(el.x),
                pxToMm(el.y),
                pxToMm(el.width),
                pxToMm(el.height)
              );
              resolve();
            };

            if (el.content.startsWith("data:image")) {
              addImageToPdf(el.content);
            } else {
              try {
                const dataUrl = await ImageProcessingService.getRoundedImage(
                  el.content,
                  el.borderRadius,
                  el.width,
                  el.height
                );
                addImageToPdf(dataUrl);
              } catch (error) {
                console.error("Resim yüklenemedi:", error);
                toast?.current?.show({
                  severity: "error",
                  summary: "Error",
                  detail: "Failed to load image",
                });
                resolve();
              }
            }
          }
        });

      // 🔹 Elemanları hazırla
      let _elements = Object.keys(elementsData).length
        ? elements.map((el) => {
          if (el.type === "text") {
            return {
              ...el,
              content: elementsData[el.content.replace("{{", "").replace("}}", "")],
            };
          } else if (el.type === "image") {
            return {
              ...el,
              content: elementsData[el.name.replace("{{", "").replace("}}", "")],
            };
          }
          return el;
        })
        : elements;

      // Sıralama
      const sortedElements = [..._elements].sort((a, b) => a.zIndex - b.zIndex);
      for (const el of sortedElements) {
        await addElementToPdf(el);
      }

      // 🔹 PDF'i blob olarak oluştur
      const pdfBlob = pdf.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);

      // 🔹 Gizli iframe oluştur
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "none";
      iframe.src = pdfUrl;
      document.body.appendChild(iframe);

      // 🔹 PDF yüklenince yazdırma ekranını aç
      iframe.onload = () => {
        setIsPrinting(false); // ✅ Loading kapat
        iframe.contentWindow.focus();
        iframe.contentWindow.print();

        // Yazdırma bittiğinde temizle
        window.addEventListener("afterprint", () => {
          document.body.removeChild(iframe);
          URL.revokeObjectURL(pdfUrl);
        });
      };
    } catch (error) {
      console.error("Error generating printable PDF:", error);
      setIsPrinting(false); // Hata olursa loading kapat
    }
  };


  return (
    <div style={{ display: "flex", flexDirection: "column", paddi: "10px" }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Canvas
          elements={
            Object.keys(elementsData).length
              ? elements.map((el) => {
                if (el.type === "text") {
                  return {
                    ...el,
                    content: elementsData[el.content.replace("{{", "").replace("}}", "")],
                  };
                } else if (el.type === "image") {
                  return {
                    ...el,
                    content: elementsData[el.name.replace("{{", "").replace("}}", "")],
                  };
                }
                return el;
              })
              : elements
          }
          // setElements={setElements}
          pageSize={pageSize}
          setSelectedElement={() => { }}
          zoom={2}
          showGuidelines={false}
          draggable={false} // Add this prop to disable dragging
        />
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
        <Button onClick={handleDownload}>Download PDF</Button>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 10 }}>
        <Button onClick={handlePrint}>Print PDF</Button>
      </div>


      {isPrinting && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
            color: "#fff",
            fontSize: "18px",
            flexDirection: "column",
          }}
        >
          <i className="pi pi-spin pi-spinner" style={{ fontSize: "2rem", marginBottom: "10px" }}></i>
  
        </div>
      )}
    </div>
  );
}

export default Viewer;
