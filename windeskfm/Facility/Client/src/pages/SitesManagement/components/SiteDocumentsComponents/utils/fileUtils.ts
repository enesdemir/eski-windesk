/**
 * Utility functions for file handling and type detection
 */

// File extension detection
export const getFileExtension = (fileName: string, url?: string): string => {
  // First try to get extension from fileName
  const fileNameParts = fileName?.split(".");
  if (fileNameParts && fileNameParts.length > 1) {
    return fileNameParts.pop()?.toLowerCase() || "";
  }

  // If no extension in fileName, try to get from URL
  if (url) {
    const urlParts = url.split(".");
    if (urlParts.length > 1) {
      // Get the last part and remove any query parameters
      const lastPart = urlParts.pop()?.toLowerCase() || "";
      return lastPart.split("?")[0]; // Remove query parameters if any
    }
  }

  return "";
};

// Check if file is an image
export const isImage = (fileName: string, url?: string): boolean => {
  const imageExtensions = ["jpeg", "jpg", "png", "gif"];
  const extension = getFileExtension(fileName, url);
  return imageExtensions.includes(extension);
};

// Check if file is a document
export const isDocument = (fileName: string, url?: string): boolean => {
  const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"];
  const extension = getFileExtension(fileName, url);
  return documentExtensions.includes(extension);
};

// Get appropriate icon for file type
export const getFileIcon = (fileName: string, url: string): string => {
  const extension = getFileExtension(fileName, url);
  const documentExtensions = ["pdf", "doc", "docx", "xlsx", "xls"];
  const imageExtensions = ["jpeg", "jpg", "png", "gif"];

  if (documentExtensions.includes(extension)) {
    return `/documentIcons/${extension}.png`;
  } else if (imageExtensions.includes(extension)) {
    return url;
  }
  return "/documentIcons/null-doc.png";
};

// Get image source for display
export const getImageSrc = (fileName: string, url: string): string => {
  if (isImage(fileName, url)) {
    return url;
  }
  return "/documentIcons/null-doc.png";
};

// Download file helper
export const downloadFile = (url: string, fileName: string) => {
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
