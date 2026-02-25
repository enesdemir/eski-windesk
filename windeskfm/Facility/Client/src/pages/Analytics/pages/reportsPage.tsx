import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

const ReportsPage = () => {
  const [searchParams] = useSearchParams();
  const [sdkIdUrl, setSdkIdUrl] = useState<string>("");

  useEffect(() => {
    const uuid = searchParams.get("uuid");
    if (uuid) {
      setSdkIdUrl(uuid); // Set the sdkIdUrl state
    }
  }, [searchParams]);

  return (
    <>
      <SignumSuperset sdkId={sdkIdUrl}></SignumSuperset>
    </>
  );
};

export default ReportsPage;
