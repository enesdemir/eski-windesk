import React, { useState, useEffect } from "react";
import axios from "axios";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import { useEmployeeCardTemplatesQuery } from "@/graphql/queries/employee/employee.queries.general.hooks";
import DownloadViewer from "../../../../id-card-builder/components/DownloadViewer";
import env from "@env"
import { EmployeeCardTemplate, EmployeesQuery } from "@/graphql/types/employee.generalTypes";
interface Params {
  employeeData: EmployeesQuery["employees"][0] | null;
}

const PrintCardV2 = ({ employeeData }: Params) => {
  const [selectedCard, setSelectedCard] = useState<any | null>(null);
  const [showDownloadViewer, setShowDownloadViewer] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);

  // GraphQL query for new version
  const { data: templateData, loading: queryLoading, error: queryError } = useEmployeeCardTemplatesQuery();

  const handleImageClick = async (card: any) => {
    setIsLoadingTemplate(true);
    
    try {
      // Parse the template schema to get elements and pageSize
      const parsedSchema = card.templateSchema ? JSON.parse(card.templateSchema) : null;
      
      if (parsedSchema && parsedSchema.elements && parsedSchema.pageSize) {
        let backgroundImage = parsedSchema.pageSize.bgImage || "";
        
        // If we have a background image URL from the GraphQL response, convert it to base64
        if (card.BackgroundImage?.url) {
          try {
            const base64Image = await convertUrlToBase64(card.BackgroundImage.url);
            backgroundImage = base64Image;
          } catch (error) {
            console.error("Failed to convert background image to base64:", error);
            // Fallback to original image if conversion fails
            backgroundImage = card.BackgroundImage.url;
          }
        }
        
        // Set the selected template with parsed data
        setSelectedTemplate({
          elements: parsedSchema.elements,
          pageSize: {
            ...parsedSchema.pageSize,
            // Use the converted base64 image or fallback
            bgImage: backgroundImage,
          }
        });
        
        // Show the download viewer
        setShowDownloadViewer(true);
      } else {
        console.error("Invalid template schema:", card.templateSchema);
        // You could show a toast or error message here
      }
    } catch (error) {
      console.error("Error parsing template schema:", error);
      // You could show a toast or error message here
    } finally {
      setIsLoadingTemplate(false);
    }
  };

  // Helper function to convert URL to base64
  const convertUrlToBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous'; // Handle CORS if needed
      
      img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        
        ctx?.drawImage(img, 0, 0);
        
        try {
          const dataURL = canvas.toDataURL('image/png');
          resolve(dataURL);
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = function() {
        reject(new Error('Failed to load image'));
      };
      
      img.src = url;
    });
  };

  return (
    <div>
      <style>{`
        .card-template-img {
          border: 1px solid #ccc;
          margin: 10px;
          max-width: 300px;
          max-height: 300px;
          height: auto;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          transition: box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .card-template-img:not(.loading) {
          cursor: pointer;
        }
      `}</style>
      <h1>Choose a card</h1>
      {queryLoading && <p>Loading card templates...</p>}
      {isLoadingTemplate && <p>Preparing template...</p>}
      {queryError && (
        <div style={{ color: 'red', margin: '10px', padding: '10px', border: '1px solid red', borderRadius: '4px' }}>
          <p>Error loading templates: {queryError.message}</p>
        </div>
      )}
      <div className="d-flex flex-wrap">
        {templateData && templateData.employeeCardTemplates.length > 0 ? templateData.employeeCardTemplates
          .filter((card) => !card.isDeleted)
          .map((card, index) => (
         (card?.BackgroundImage?.url && <img
            key={index}
            src={card?.BackgroundImage?.url ?? undefined}
            alt={`Card Template ${index + 1}`}
            onClick={() => handleImageClick(card)}
            className={`card-template-img ${isLoadingTemplate ? 'loading' : ''}`}
          />)
        )) : !queryLoading && <p>No card available</p>}
      </div>
      
      {/* Download Viewer Dialog */}
      {selectedTemplate && (
        <DownloadViewer
          visible={showDownloadViewer}
          onHide={() => {
            setShowDownloadViewer(false);
            setSelectedTemplate(null);
          }}
          elements={selectedTemplate.elements}
          pageSize={selectedTemplate.pageSize}
          disableVariableInputs={true}
          employeeData={employeeData || undefined}
        />
      )}
    </div>
  );
};

export default PrintCardV2;
