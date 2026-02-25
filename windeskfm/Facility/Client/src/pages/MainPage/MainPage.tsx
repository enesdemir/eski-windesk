import SampleVideos from "./components/SampleVideos/SampleVideos";
import Features from "./components/Features/Features";
import { AddCards } from "./components/AddCards/AddCards";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import SiteDashboard from "./components/SiteDashboard/SiteDashboard";

const MainPage = () => {
  // Get customer code from localStorage or wherever it's stored
  const customerCode = env.VITE_API_CUSTOMER_CODE;
  const customerInstance = env.VITE_API_FEATURE_FLAG_CUSTOMER_INSTANCE;
  console.log("customerInstance", customerInstance);

  if (customerInstance === Customers.KUTAHYA_HAST) {
    return (
      <div
        className="grid"
        style={{
          backgroundImage: "url('/images/kutahyash/kutahyash.jpg')",
          backgroundAttachment: "fixed",
          backgroundSize: "cover", // Ensures the image covers the entire container
          backgroundPosition: "center", // Centers the image
          height: "100vh", // Sets the height to full viewport
          overflow: "auto", // Allows for scrolling
          margin: "-2rem",
          marginTop: "-3rem",
          position: "absolute",
          width: "100%",
        }}
      ></div>
    );
  }

  // If customer code is not EMLAKYONETIMI, return empty div
  if (customerCode !== Customers.EmlakYonetim) {
    return (
      <div
        className="grid"
        style={{
          backgroundImage: "url('/images/homepage-building_light.jpg')",
          backgroundAttachment: "fixed",
          backgroundSize: "cover", // Ensures the image covers the entire container
          backgroundPosition: "center", // Centers the image
          height: "100vh", // Sets the height to full viewport
          overflow: "auto", // Allows for scrolling
          margin: "-2rem",
          marginTop: "-3rem",
          position: "absolute",
          width: "100%",
        }}
      >
        <Features />
        {/* <SampleVideos /> */}
        <AddCards />
      </div>
    );
  }

  // If customer code is EMLAKYONETIMI, return the main content
  return <SiteDashboard />;
};

export default MainPage;
