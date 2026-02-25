import Feature from "./Feature";
import { useFeaturesData } from "../../data/features";
import { useTranslation } from "react-i18next";

const Features = () => {
  const { t } = useTranslation(["common"]);

  const features = useFeaturesData();

  const getMarginLeft = () => {
    console.log(window.innerWidth);
    if (window.innerWidth >= 1920) return "11rem"; // Extra large screen
    if (window.innerWidth >= 1024) return "6.5rem"; // medium screen
    return "8rem"; // Small screen
  };

  return (
    <div>
      <div className="grid flex justify-content-center flex-wrap text-center ">
        <div className="col-12 text-center mt-8">
          <div className="mb-3 font-bold text-3xl text-left" style={{ marginLeft: getMarginLeft() }}>
            <span className="text-gray-50 font-light">windesk.</span>
            <span className="text-gray-50 font-bold mr-3">fm</span>

            <span className="text-gray-50 font-light">{t("Computerized Aided Facility Management")}</span>
          </div>
        </div>

        {features.map((feature) => {
          return (
            <Feature
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
              to={feature.to}
              extra_to={feature.extra_to}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Features;
