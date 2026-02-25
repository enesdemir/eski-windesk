/**
 * Space Sticker Builder - Usage Examples
 * 
 * This file contains practical examples of how to use the Space Sticker Builder
 * in your application.
 */

import React, { useState } from 'react';
import { 
  SpaceStickerEditor, 
  DownloadViewer, 
  generateSpaceBarcode 
} from './index';

// ============================================================================
// Example 1: Basic Editor Usage
// ============================================================================

export function BasicSpaceStickerEditor() {
  return (
    <div className="p-4">
      <h1>Space Sticker Designer</h1>
      <SpaceStickerEditor />
    </div>
  );
}

// ============================================================================
// Example 2: Generate Sticker for a Specific Space
// ============================================================================

export function GenerateStickerForSpace({ space }) {
  const [showViewer, setShowViewer] = useState(false);
  const [template, setTemplate] = useState(null);

  // Sample template (in production, load from database)
  const doorPlateTemplate = {
    elements: [
      {
        id: 1,
        type: 'text',
        content: '{{spaceName}}',
        fontSize: 24,
        fontWeight: 'bold',
        x: 20,
        y: 20,
        width: 160,
        height: 30
      },
      {
        id: 2,
        type: 'text',
        content: '{{spaceCode}}',
        fontSize: 16,
        x: 20,
        y: 55,
        width: 100,
        height: 20
      },
      {
        id: 3,
        type: 'image',
        name: '{{qr}}',
        x: 130,
        y: 10,
        width: 60,
        height: 60
      }
    ],
    pageSize: {
      width: 200,
      height: 100,
      orientation: 'landscape',
      bgColor: '#ffffff'
    }
  };

  // Map space data to sticker variables
  const spaceData = {
    spaceName: space.name || 'Room Name',
    spaceCode: space.code || 'ROOM-001',
    spaceType: space.type?.name || 'Office',
    floor: space.floor?.name || '1st Floor',
    building: space.building?.name || 'Main Building',
    capacity: space.capacity ? `${space.capacity} persons` : 'N/A',
    area: space.area ? `${space.area} m²` : 'N/A',
    department: space.department?.name || 'N/A',
    spaceImage: space.images?.[0]?.url || '/api/placeholder/150/100',
    facilityLogo: space.facility?.logo?.url || '/api/placeholder/120/40'
  };

  return (
    <div>
      <button onClick={() => {
        setTemplate(doorPlateTemplate);
        setShowViewer(true);
      }}>
        Generate Door Plate
      </button>

      {showViewer && template && (
        <DownloadViewer
          visible={showViewer}
          onHide={() => setShowViewer(false)}
          elements={template.elements}
          pageSize={template.pageSize}
          initialValues={spaceData}
        />
      )}
    </div>
  );
}

// ============================================================================
// Example 3: Bulk Sticker Generation
// ============================================================================

export function BulkStickerGeneration({ spaces }) {
  const [generating, setGenerating] = useState(false);

  const template = {
    elements: [
      {
        id: 1,
        type: 'text',
        content: '{{spaceName}}',
        fontSize: 20,
        x: 10,
        y: 10
      },
      {
        id: 2,
        type: 'image',
        name: '{{barcode}}',
        x: 10,
        y: 40,
        width: 150,
        height: 50
      }
    ],
    pageSize: { width: 170, height: 100 }
  };

  const generateAllStickers = async () => {
    setGenerating(true);
    
    for (const space of spaces) {
      const spaceData = {
        spaceName: space.name,
        spaceCode: space.code,
        // ... map other fields
      };

      // Generate PDF for each space
      // Implementation depends on your PDF generation service
      await generateStickerPDF(template, spaceData, space.code);
    }
    
    setGenerating(false);
    alert('All stickers generated!');
  };

  return (
    <div>
      <h2>Generate Stickers for {spaces.length} Spaces</h2>
      <button 
        onClick={generateAllStickers}
        disabled={generating}
      >
        {generating ? 'Generating...' : 'Generate All'}
      </button>
    </div>
  );
}

// ============================================================================
// Example 4: Template Library
// ============================================================================

export function TemplateLibrary() {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);

  // Load templates from localStorage
  React.useEffect(() => {
    const savedTemplates = JSON.parse(
      localStorage.getItem('spaceStickerTemplates') || '[]'
    );
    setTemplates(savedTemplates);
  }, []);

  const deleteTemplate = (templateId) => {
    const updatedTemplates = templates.filter(t => t.id !== templateId);
    localStorage.setItem('spaceStickerTemplates', JSON.stringify(updatedTemplates));
    setTemplates(updatedTemplates);
  };

  return (
    <div className="template-library">
      <h2>Saved Templates</h2>
      <div className="template-grid">
        {templates.map(template => (
          <div key={template.id} className="template-card">
            <h3>Template {template.id}</h3>
            <p>{template.elements.length} elements</p>
            <p>{template.pageSize.width} × {template.pageSize.height} mm</p>
            <button onClick={() => setSelectedTemplate(template)}>
              Use Template
            </button>
            <button onClick={() => deleteTemplate(template.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>

      {templates.length === 0 && (
        <p>No templates saved yet. Create one in the editor!</p>
      )}
    </div>
  );
}

// ============================================================================
// Example 5: Custom Barcode Generation
// ============================================================================

export function CustomBarcodeExample() {
  const [spaceCode, setSpaceCode] = useState('ROOM-101');
  const [barcodeUrl, setBarcodeUrl] = useState('');

  const generateBarcode = () => {
    const url = generateSpaceBarcode(spaceCode, {
      width: 2,
      height: 60,
      fontSize: 14,
      margin: 10,
      displayValue: true
    });
    setBarcodeUrl(url);
  };

  return (
    <div>
      <h3>Custom Barcode Generator</h3>
      <input 
        type="text" 
        value={spaceCode}
        onChange={(e) => setSpaceCode(e.target.value)}
        placeholder="Enter space code"
      />
      <button onClick={generateBarcode}>Generate</button>
      
      {barcodeUrl && (
        <div>
          <img src={barcodeUrl} alt="Space Barcode" />
          <a href={barcodeUrl} download={`${spaceCode}-barcode.png`}>
            Download Barcode
          </a>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Example 6: Space Detail Page Integration
// ============================================================================

export function SpaceDetailWithSticker({ spaceId }) {
  const [space, setSpace] = useState(null);
  const [showStickerGen, setShowStickerGen] = useState(false);

  React.useEffect(() => {
    // Fetch space data
    fetchSpace(spaceId).then(setSpace);
  }, [spaceId]);

  if (!space) return <div>Loading...</div>;

  return (
    <div className="space-detail">
      <h1>{space.name}</h1>
      <div className="space-info">
        <p><strong>Code:</strong> {space.code}</p>
        <p><strong>Type:</strong> {space.type?.name}</p>
        <p><strong>Floor:</strong> {space.floor?.name}</p>
        <p><strong>Capacity:</strong> {space.capacity} persons</p>
      </div>

      <button onClick={() => setShowStickerGen(true)}>
        🏷️ Generate Sticker
      </button>

      {showStickerGen && (
        <GenerateStickerForSpace space={space} />
      )}
    </div>
  );
}

// ============================================================================
// Example 7: Predefined Template Presets
// ============================================================================

export const TEMPLATE_PRESETS = {
  doorPlate: {
    name: 'Door Plate',
    elements: [
      {
        id: 1,
        type: 'text',
        content: '{{spaceName}}',
        fontSize: 24,
        fontWeight: 'bold',
        x: 20,
        y: 20,
        width: 160,
        height: 30
      },
      {
        id: 2,
        type: 'text',
        content: '{{capacity}}',
        fontSize: 14,
        x: 20,
        y: 55,
        width: 100,
        height: 20
      },
      {
        id: 3,
        type: 'image',
        name: '{{qr}}',
        x: 130,
        y: 10,
        width: 70,
        height: 70
      }
    ],
    pageSize: { width: 200, height: 100, bgColor: '#ffffff' }
  },

  simpleLabel: {
    name: 'Simple Label',
    elements: [
      {
        id: 1,
        type: 'text',
        content: '{{spaceCode}}',
        fontSize: 16,
        x: 10,
        y: 5
      },
      {
        id: 2,
        type: 'image',
        name: '{{barcode}}',
        x: 10,
        y: 25,
        width: 130,
        height: 40
      }
    ],
    pageSize: { width: 150, height: 70, bgColor: '#ffffff' }
  },

  wallSign: {
    name: 'Wall Sign',
    elements: [
      {
        id: 1,
        type: 'image',
        name: '{{facilityLogo}}',
        x: 20,
        y: 20,
        width: 120,
        height: 40
      },
      {
        id: 2,
        type: 'text',
        content: '{{spaceName}}',
        fontSize: 32,
        fontWeight: 'bold',
        x: 20,
        y: 70,
        width: 260,
        height: 40
      },
      {
        id: 3,
        type: 'text',
        content: '{{department}}',
        fontSize: 20,
        x: 20,
        y: 115,
        width: 200,
        height: 25
      }
    ],
    pageSize: { width: 300, height: 150, bgColor: '#f0f0f0' }
  }
};

// ============================================================================
// Helper Functions
// ============================================================================

async function fetchSpace(spaceId) {
  // Implement your space fetching logic
  return {
    id: spaceId,
    name: 'Conference Room A',
    code: 'CONF-A-101',
    type: { name: 'Conference Room' },
    floor: { name: '1st Floor' },
    building: { name: 'Main Building' },
    capacity: 12,
    area: 45,
    department: { name: 'IT Department' }
  };
}

async function generateStickerPDF(template, data, filename) {
  // Implement your PDF generation logic
  console.log('Generating PDF:', filename, template, data);
  // Return promise or download file
}

// ============================================================================
// Export all examples
// ============================================================================

export default {
  BasicSpaceStickerEditor,
  GenerateStickerForSpace,
  BulkStickerGeneration,
  TemplateLibrary,
  CustomBarcodeExample,
  SpaceDetailWithSticker,
  TEMPLATE_PRESETS
};
