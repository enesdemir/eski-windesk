import React, { useState } from "react";
import Viewer from "./Viewer/Viewer";
import env from "@env"
import { EmployeesQuery } from "@/graphql/types/employee.generalTypes";
import elementsData1 from "./Viewer/elements.json";
import elementsData2 from "./Viewer/elements2.json";
import elementsData3 from "./Viewer/elements3.json";
import elementsData4 from "./Viewer/elements4.json";
interface Params {
  employeeData: EmployeesQuery["employees"][0] | null;
}

const environmentData = {
  "SIGNUMDEMO": [
    {
      image: "/images/cards/demo_id_card_yatay.jpg",
      name: "demo_id_card_yatay",
      elements: elementsData3.elements,
      pageSize: elementsData3.pageSize,
    },
    {
      image: "/images/cards/demo_id_card_dikey.jpg",
      name: "demo_id_card_dikey",
      elements: elementsData4.elements,
      pageSize: elementsData4.pageSize,
    }
  ],
  "ALH": [
    {
      image: "/images/cards/el_hakeem_sam_0112.png",
      name: "el_hakeem_sam_0112",
      elements: elementsData1.elements,
      pageSize: elementsData1.pageSize,
    },
    {
      image: "/images/cards/el_hakeem_maysan12.png",
      name: "el_hakeem_maysan12",
      elements: elementsData2.elements,
      pageSize: elementsData2.pageSize,
    }
  ]
}

let cards = environmentData[env.VITE_API_CUSTOMER_CODE as keyof typeof environmentData] || [];

type CardType = {
  image: string;
  name: string;
  elements: any;
  pageSize: any;
}

const PrintCard = ({ employeeData }: Params) => {
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);

  const handleImageClick = (image: CardType) => {
    setSelectedCard(image);
  };

  return (
    <div>
      {selectedCard ? (
        <div>
          {/* <img src={selectedImage} alt="Selected" style={{ width: '500px', height: 'auto' }} /> */}
          <Viewer employeeData={employeeData} elements={selectedCard.elements} pageSize={selectedCard.pageSize} />
        </div>
      ) : (
        <>
          <h1>Choose a card</h1>
          <div className="d-flex flex-wrap">
            {cards.length > 0 ? cards.map((card, index) => (
              <img
                key={index}
                src={card.image}
                alt={`Image ${index + 1}`}
                onClick={() => handleImageClick(card)}
                style={{
                  border: "1px solid #ccc",
                  cursor: "pointer",
                  margin: "10px",
                  transition: "transform 0.2s",
                  maxWidth: "300px",
                  maxHeight: "300px",
                  height: "auto",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
            )): <p>No card available</p>}
          </div>
        </>
      )}
    </div>
  );
};

export default PrintCard;
