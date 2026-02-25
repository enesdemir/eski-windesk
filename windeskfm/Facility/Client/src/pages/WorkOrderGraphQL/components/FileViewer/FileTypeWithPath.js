const GetFileType = (path,access) => {
    let res;
    let fileType;
    //console.log(path,access);
    if (access) {
      fileType=access;
    } else {
      fileType = path.split('.')[1];
    }
  
    if (fileType === "jpeg" || fileType === "jpg" || fileType === "png" || fileType === "gif" || fileType === "JPEG"  ) {
      res = "img"
    }
    if (fileType === "pdf") {
      res = "pdf";
    }
    if (fileType === "doc") {
      res = "doc";
    }
    if (fileType === "docx") {
      res = "docx";
    }
    if (fileType === "xlsx") {
      res = "xlsx";
    }
    return res;
  }
  export default GetFileType;
  