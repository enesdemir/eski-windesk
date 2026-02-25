import { t } from "i18next";
import { Card } from "primereact/card";
import { useNavigate } from "react-router-dom";

const AssetLibrary = () => {
  const navigate = useNavigate();
  // const [category, setCategory] = React.useState(""); // Initialize category state

  const handleCardClick = (newCategory: any) => {
    // setCategory(newCategory);
    navigate(`/asset-library-view/?category=${newCategory}`);
  };

  const headerElectrical = (
    <img style={{ height: "200px", objectFit: "cover" }} alt="Card" src="/images/assetLibrary/component.jpg" />
  );
  const headerMechanic = (
    <img style={{ height: "200px", objectFit: "cover" }} alt="Card" src="/images/assetLibrary/spare.jpg" />
  );
  const headerOtherSystems = (
    <img style={{ height: "200px", objectFit: "cover" }} alt="Card" src="/images/assetLibrary/resource.jpg" />
  );
  return (
    <>
      <div style={{ height: "50px" }}></div>
      <div className="grid">
        <div className="col-4">
          <div className="flex justify-content-end">
            <Card
              title={t("Component")}
              //subTitle="Subtitle"
              header={headerElectrical}
              className="md:w-25rem"
              style={{ cursor: "pointer" }}
              onClick={() => handleCardClick("Component")}
            ></Card>
          </div>
        </div>
        <div className="col-4">
          <div className="flex justify-content-center">
            <Card
              title={t("Spare")}
              //subTitle="Subtitle"
              header={headerMechanic}
              className="md:w-25rem"
              style={{ cursor: "pointer" }}
              onClick={() => handleCardClick("Spare")}
            ></Card>
          </div>
        </div>
        <div className="col-4">
          <div className="flex justify-content-start">
            <Card
              title={t("Resource")}
              //subTitle="Subtitle"
              header={headerOtherSystems}
              className="md:w-25rem"
              style={{ cursor: "pointer" }}
              onClick={() => handleCardClick("Resource")}
            ></Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetLibrary;
