import { useState, useEffect } from "react";

export default function useFetch() {
  const [data, setData] = useState([]);

  const urls = ["assets/i18n/common/tr.json", "assets/i18n/common/en.json", "assets/i18n/common/ar.json"]
  const fetchData = async () => {
      const dataArray = [];
      for (const url of urls) {
               await fetch(url).then((res)=>res.json())
                                     .then((jsonData)=>dataArray.push(jsonData))
                                            .catch((e)=>console.log("Error fetching file"))
      }
      setData(dataArray);
  
  }

  useEffect(() => {
    fetchData()
  }, []);

  return data 
}