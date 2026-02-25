import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";


export const OwnerOccupantPage = () => {
  const params = useParams();
  const siteId = params.id || "";
  const [searchParams] = useSearchParams();




  return (
    <div className="tabview-demo">
     Malik Sakin ekleme listeleme
    </div>
  );
};
