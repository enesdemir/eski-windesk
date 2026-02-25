import { SignumSuperset } from "@/components/SignumComponents/SignumSuperset";
import env from "@env";

export const NumberandRatesofWorkOrders = () => {
  return (
    <>
      <SignumSuperset sdkId={env.VITE_API_SUPERSET_ANALYTICS_NUMBER_AND_RATES_OF_WORKORDERS}></SignumSuperset>
    </>
  );
};
