# Space Sticker Builder - Quick Start Guide

## Getting Started

### 1. Import and Use the Editor

```javascript
import SpaceStickerEditor from '@/space-sticker-builder/pages/Editor';

function MyComponent() {
  return <SpaceStickerEditor />;
}
```

### 2. Available Variables in Templates

Use these variables in your sticker designs by wrapping them in double curly braces:

```javascript
{{spaceName}}      // "Conference Room A"
{{spaceCode}}      // "CONF-A-101"
{{spaceType}}      // "Conference Room"
{{floor}}          // "1st Floor"
{{building}}       // "Main Building"
{{capacity}}       // "12 persons"
{{area}}           // "45 m²"
{{department}}     // "IT Department"
{{spaceImage}}     // Photo of the space
{{facilityLogo}}   // Organization logo
{{qr}}             // QR code (auto-generated from spaceCode)
{{barcode}}        // Barcode (auto-generated from spaceCode)
```

### 3. Programmatic Usage

#### Generate PDF for a Space

```javascript
import DownloadViewer from '@/space-sticker-builder/components/DownloadViewer';

function SpaceStickerPDF() {
  const elements = []; // Your design elements
  const pageSize = { width: 200, height: 100 };
  const spaceData = {
    spaceName: 'Conference Room A',
    spaceCode: 'CONF-A-101',
    spaceType: 'Conference Room',
    floor: '1st Floor',
    building: 'Main Building',
    capacity: '12 persons',
    area: '45 m²',
    department: 'IT Department'
  };

  return (
    <DownloadViewer
      visible={true}
      onHide={() => {}}
      elements={elements}
      pageSize={pageSize}
      initialValues={spaceData}
    />
  );
}
```

#### Read Template from localStorage

```javascript
// Get all saved templates
const templates = JSON.parse(localStorage.getItem('spaceStickerTemplates') || '[]');

// Get a specific template
const template = templates.find(t => t.id === 'template-123');

// Use the template
if (template) {
  setElements(template.elements);
  setPageSize(template.pageSize);
}
```

#### Save Template to localStorage

```javascript
const templateData = {
  elements: elements,
  pageSize: pageSize,
  createdAt: new Date().toISOString()
};

const existingTemplates = JSON.parse(localStorage.getItem('spaceStickerTemplates') || '[]');
const templateId = `template-${Date.now()}`;
existingTemplates.push({ id: templateId, ...templateData });
localStorage.setItem('spaceStickerTemplates', JSON.stringify(existingTemplates));
```

### 4. Common Sticker Sizes

```javascript
// Door Plate
const doorPlate = { width: 200, height: 100, orientation: 'landscape' };

// Wall Sign
const wallSign = { width: 300, height: 150, orientation: 'landscape' };

// Small Sticker
const smallSticker = { width: 50, height: 30, orientation: 'landscape' };

// Large Sticker
const largeSticker = { width: 100, height: 70, orientation: 'landscape' };

// Square Sticker
const squareSticker = { width: 100, height: 100, orientation: 'portrait' };
```

### 5. Generate Barcode for Space

```javascript
import { generateSpaceBarcode } from '@/space-sticker-builder/utils/barcodeGenerator';

const barcodeUrl = generateSpaceBarcode('CONF-A-101', {
  width: 1,
  height: 50,
  fontSize: 10,
  margin: 4
});

// Use barcodeUrl in an <img> tag
<img src={barcodeUrl} alt="Space Barcode" />
```

### 6. Generate QR Code for Space

```javascript
import QRCode from 'qrcode';

QRCode.toDataURL('CONF-A-101', {
  errorCorrectionLevel: 'H',
  color: { dark: '#000000', light: '#0000' }
}, (err, url) => {
  if (!err) {
    // Use url in an <img> tag
    console.log(url);
  }
});
```

## Integration Points

### With Space Management Module

```javascript
// Fetch space data from your API
const spaceData = await fetchSpace(spaceId);

// Map to sticker variables
const stickerData = {
  spaceName: spaceData.name,
  spaceCode: spaceData.code,
  spaceType: spaceData.type?.name,
  floor: spaceData.floor?.name,
  building: spaceData.building?.name,
  capacity: `${spaceData.capacity} persons`,
  area: `${spaceData.area} m²`,
  department: spaceData.department?.name,
  spaceImage: spaceData.images?.[0]?.url,
  facilityLogo: spaceData.facility?.logo?.url
};

// Generate sticker
<DownloadViewer
  elements={template.elements}
  pageSize={template.pageSize}
  initialValues={stickerData}
/>
```

### Bulk Generation

```javascript
// Generate stickers for multiple spaces
const spaces = await fetchAllSpaces();

spaces.forEach(space => {
  const stickerData = {
    spaceName: space.name,
    spaceCode: space.code,
    // ... map other fields
  };
  
  // Generate PDF for each space
  generateStickerPDF(template, stickerData);
});
```

## Common Patterns

### 1. Door Plate with QR Code

```javascript
const doorPlateTemplate = {
  elements: [
    {
      type: 'text',
      content: '{{spaceName}}',
      fontSize: 24,
      fontWeight: 'bold',
      x: 20,
      y: 20
    },
    {
      type: 'text',
      content: '{{spaceCode}}',
      fontSize: 16,
      x: 20,
      y: 50
    },
    {
      type: 'image',
      name: '{{qr}}',
      x: 140,
      y: 20,
      width: 60,
      height: 60
    }
  ],
  pageSize: { width: 200, height: 100 }
};
```

### 2. Simple Room Label

```javascript
const roomLabelTemplate = {
  elements: [
    {
      type: 'text',
      content: '{{spaceName}}',
      fontSize: 20,
      x: 10,
      y: 10
    },
    {
      type: 'text',
      content: '{{capacity}}',
      fontSize: 12,
      x: 10,
      y: 40
    }
  ],
  pageSize: { width: 100, height: 70 }
};
```

### 3. Asset Tag with Barcode

```javascript
const assetTagTemplate = {
  elements: [
    {
      type: 'text',
      content: '{{spaceCode}}',
      fontSize: 14,
      x: 10,
      y: 5
    },
    {
      type: 'image',
      name: '{{barcode}}',
      x: 10,
      y: 25,
      width: 150,
      height: 50
    }
  ],
  pageSize: { width: 170, height: 80 }
};
```

## Styling Elements

```javascript
// Text element
{
  type: 'text',
  content: '{{spaceName}}',
  fontSize: 20,
  fontFamily: 'Helvetica',
  fontWeight: 'bold',      // 'normal', 'bold'
  textAlign: 'center',      // 'left', 'center', 'right'
  verticalAlign: 'middle',  // 'top', 'middle', 'bottom'
  color: '#000000',
  rotation: 0,              // degrees
  x: 10,
  y: 10,
  width: 180,
  height: 30
}

// Image element
{
  type: 'image',
  content: 'https://example.com/logo.png',
  name: '{{facilityLogo}}',
  borderRadius: 8,          // rounded corners
  borderWidth: 2,           // border thickness
  borderColor: '#000000',
  borderStyle: 'solid',     // 'solid', 'dashed', 'dotted'
  rotation: 0,
  x: 10,
  y: 10,
  width: 100,
  height: 50
}
```

## Tips

1. **Use Guidelines**: Enable guidelines in the editor for precise alignment
2. **Keyboard Shortcuts**: Use arrow keys to fine-tune positioning
3. **Test Print**: Always test print before bulk production
4. **Save Templates**: Save commonly used designs as templates
5. **Background Images**: Use facility floor plans as background for context
6. **QR Code Size**: Minimum 20×20mm for reliable scanning
7. **Font Size**: Minimum 8pt for readability
8. **Print Margins**: Leave 2-3mm margin on all sides

## Troubleshooting

**QR Code not generating?**
- Ensure `spaceCode` has a value
- Check browser console for errors

**Barcode appears blank?**
- Verify barcode library is loaded
- Check `spaceCode` format (alphanumeric works best)

**PDF quality poor?**
- Increase image resolution
- Use vector graphics when possible
- Check zoom level before export

**Elements not aligning?**
- Enable grid for better alignment
- Use keyboard shortcuts for fine-tuning
- Check element z-index for layering issues
