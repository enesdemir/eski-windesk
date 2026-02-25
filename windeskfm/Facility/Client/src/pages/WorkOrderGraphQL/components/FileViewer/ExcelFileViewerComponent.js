import React, { useState, useEffect } from "react";
import { ExcelRenderer } from "react-excel-renderer";


const ExcelViewerComponent = ({ selectedFilePath, downloadMessage }) => {
  const [data, setData] = useState({ rows: [], cols: [] });
  const [error, setError] = useState(null);

  const fetchFileAsBlob = async (selectedFilePath) => {
    try {
 
      window.open(selectedFilePath, '_blank', 'noopener, noreferrer');

      const response = await fetch(selectedFilePath);
      const blob = await response.blob();
      return blob;
    } catch (err) {
      throw new Error("Failed to fetch file");
    }
  };

  const processExcelData = (rows) => {
    const maxColumns = rows.map((max, row) => Math.max(max, row.length), 0);
    const processedRows = rows.map((row) => {
      const newRow = row.map((cell) => (cell === undefined || cell === null ? "-" : cell));
      while (newRow.length < maxColumns) {
        newRow.push("-");
      }
      return newRow;
    });

    return processedRows;
  };

  const renderExcelFile = async (filePath) => {
    try {
      const fileBlob = await fetchFileAsBlob(filePath);
      ExcelRenderer(fileBlob, (err, resp) => {
        if (err) {
          setError(err);
          console.error(err);
        } else {
          console.log("Initial Excel data:", resp);

          const processedRows = processExcelData(resp.rows);
          const columns = processedRows.length > 0 ? processedRows[0] : [];
          setData({ rows: processedRows, cols: columns });
          setError(null);
        }
      });
    } catch (err) {
      setError(err);
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedFilePath) {
      window.open(selectedFilePath, '_blank', 'noopener, noreferrer');
      renderExcelFile(selectedFilePath);
    }
  }, [selectedFilePath]);

  return (
    <h5>
      {downloadMessage}
      </h5>
     
        

  );
};

export default ExcelViewerComponent;
