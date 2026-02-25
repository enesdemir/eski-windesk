import React from "react";
import FileViewer from "react-file-viewer";

// import FileTypeWithPath from "../../lib/FileTypeWithPath";

//pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.js`;

const FileViewerComponent = ({ selectedFilePath, selectedFileType }) => {
  const file = selectedFilePath;
  const onError = (e) => {
    console.log(e, "error in file-viewer");
  };

  return (
      <FileViewer fileType={selectedFileType} filePath={file} onError={onError} />
  );
};
export default FileViewerComponent;
