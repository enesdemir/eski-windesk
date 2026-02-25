import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";

type PDFviewerProps = {
  selectedItem?: any;
  setPDFViewer?: (open: boolean) => void;
};

pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.js", import.meta.url).toString();

const PDFviewerDialog = ({ selectedItem, setPDFViewer }: PDFviewerProps) => {
  const [pdfFile, setPdfFile] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);

  useEffect(() => {
    let objectUrl: string | null = null;

    if (selectedItem?.AccrualDocument?.[0]?.url) {
      fetch(selectedItem.AccrualDocument[0].url)
        .then((res) => res.blob())
        .then((blob) => {
          objectUrl = URL.createObjectURL(blob);
          setPdfFile(objectUrl);
        })
        .catch(console.error);
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setPdfFile(null);
      setNumPages(0);
    };
  }, [selectedItem]);

  // PDF indirme
  const downloadPDF = () => {
    if (!pdfFile) return;
    const link = document.createElement("a");
    link.href = pdfFile;
    link.download = selectedItem?.name || "document.pdf";
    link.click();
  };

  return (
    <Dialog
      visible={!!selectedItem}
      onHide={() => setPDFViewer?.(false)}
      header={selectedItem?.name || "PDF Viewer"}
      style={{ width: "fit-content", maxHeight: "80vh" }}
      modal
      contentStyle={{ overflowY: "auto" }}
    >
      {pdfFile ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <Button
            id="exportBtn"
            label="Download"
            icon="pi pi-download"
            onClick={downloadPDF}
            className="p-button-sm p-button-text"
            style={{ width: "fit-content" }}
          />
          <Document file={pdfFile} onLoadSuccess={({ numPages }) => setNumPages(numPages)}>
            {Array.from({ length: numPages }, (_, i) => (
              <Page
                key={`page_${i}`}
                pageNumber={i + 1}
                width={600}
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            ))}
          </Document>
        </div>
      ) : (
        <p>PDF yükleniyor...</p>
      )}
    </Dialog>
  );
};

export default PDFviewerDialog;
