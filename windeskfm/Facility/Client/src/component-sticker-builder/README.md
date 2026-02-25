# Component Sticker Builder

A visual designer for creating custom stickers and labels for asset components in the facility management system. This tool allows you to design professional equipment tags, asset labels, and component identification stickers with dynamic data fields.

## 📋 Overview

The Component Sticker Builder enables you to:
- **Design Custom Stickers**: Visual drag-and-drop interface for creating component labels
- **Use Dynamic Variables**: Insert component data like serial numbers, barcodes, warranty info
- **Batch Printing**: Generate stickers for multiple components at once
- **Template Management**: Save and reuse sticker templates
- **Professional Output**: Export high-quality PDF stickers

## 🎯 Key Features

### Visual Editor
- Drag-and-drop interface for placing elements
- Real-time preview of your sticker design
- Support for text, images, QR codes, and barcodes
- Customizable fonts, colors, and styling
- Precise positioning with guidelines and grid
- Keyboard shortcuts for efficient editing

### Component Variables
Access comprehensive component data:
- **Identification**: assetIdentifier, serialNo, barCode, tagNumber
- **Details**: name, description, className, type
- **Location**: locationName, locationCode, floor, building
- **System Info**: systemName, systemKey
- **Brand/Model**: brandName, modelName
- **Warranty**: warrantyStartDate, warrantyDurationLabor, warrantyDurationParts
- **Dates**: installationDate, createdAt
- **Status**: status, tags
- **Media**: componentImage, qr, barcode codes
- **Creator**: createdByName, createdByEmail

### Predefined Sizes
- **Asset Tag**: 50 × 30 mm (small component labels)
- **Component Label**: 70 × 50 mm (standard equipment tags)
- **Equipment Plate**: 100 × 70 mm (medium-sized tags)
- **Large Equipment Tag**: 150 × 100 mm (large machinery labels)
- **Service Panel**: 200 × 150 mm (control panel labels)
- **Barcode Label**: 70 × 25 mm (barcode-focused labels)
- **QR Code Label**: 60 × 60 mm (QR code labels)
- **Custom**: Define your own dimensions

## 🚀 Quick Start

### Basic Usage

```jsx
import { ComponentStickerEditor } from '@/component-sticker-builder';

function MyComponent() {
  return <ComponentStickerEditor />;
}
```

### Creating Your First Component Sticker

1. **Set Page Size**: Choose from predefined sizes or set custom dimensions
2. **Add Elements**: 
   - Drag text variables for component data
   - Add images, logos, or photos
   - Insert QR codes or barcodes for identification
3. **Design**: Position and style elements using the properties panel
4. **Preview**: See real-time preview with sample data
5. **Save Template**: Store your design for future use
6. **Export**: Download as PDF or print directly

### Example Template

A typical equipment tag might include:
```
{{name}} - Component name
{{serialNo}} - Serial number
{{barCode}} - Bar code
{{locationName}} - Where it's installed
{{installationDate}} - Installation date
{{warrantyStartDate}} - Warranty info
{{barcode}} - Visual barcode
```

## 📖 Variable Reference

### Basic Information
- `{{name}}` - Component name
- `{{assetIdentifier}}` - Unique asset identifier
- `{{key}}` - System key
- `{{serialNo}}` - Serial number
- `{{barCode}}` - Bar code
- `{{tagNumber}}` - Tag number
- `{{description}}` - Description
- `{{className}}` - Class name
- `{{type}}` - Component type

### Location Details
- `{{locationName}}` - Facility structure name
- `{{locationCode}}` - Location code
- `{{floor}}` - Floor location
- `{{building}}` - Building name

### System Information
- `{{systemName}}` - System name
- `{{systemKey}}` - System key

### Brand & Model
- `{{brandName}}` - Manufacturer brand
- `{{modelName}}` - Model number

### Warranty Information
- `{{warrantyStartDate}}` - Warranty start date
- `{{warrantyDurationLabor}}` - Labor warranty duration
- `{{warrantyDurationParts}}` - Parts warranty duration
- `{{warrantyGuarantorLabor}}` - Labor guarantor
- `{{warrantyGuarantorParts}}` - Parts guarantor

### Dates
- `{{installationDate}}` - Installation date
- `{{createdAt}}` - Created date

### Status & Tags
- `{{status}}` - Current status
- `{{tags}}` - Component tags

### Creator Info
- `{{createdByName}}` - Creator name
- `{{createdByEmail}}` - Creator email

### Media & Codes
- `{{componentImage}}` - Component photo
- `{{facilityLogo}}` - Facility logo
- `{{qr}}` - QR code
- `{{barcode}}` - Barcode

## 🖨️ Batch Printing

Generate stickers for multiple components:

```jsx
import { BatchPrintComponentStickers } from '@/component-sticker-builder';

function MyBatchPrint() {
  return <BatchPrintComponentStickers />;
}
```

Features:
- Select multiple components
- Choose a template
- Filter by location, system, or type
- Generate single PDF with all stickers
- Print-ready output

## 💾 Template Management

Save and manage your sticker templates:

```jsx
import { ComponentTemplateManagement } from '@/component-sticker-builder';

function TemplateManager() {
  return <ComponentTemplateManagement />;
}
```

## ⌨️ Keyboard Shortcuts

- `+/=` - Increase font size or image size
- `-/_` - Decrease font size or image size
- `Delete/Backspace` - Delete selected element
- `Arrow Keys` - Move element (1px)
- `Shift + Arrow` - Move element (10px)
- `Ctrl + C` - Copy element
- `Ctrl + V` - Paste element
- `Ctrl + D` - Duplicate element

## 🎨 Styling Options

### Text Elements
- Font family (Helvetica, Arial, Times, Courier, Gothic, etc.)
- Font size (8-72pt)
- Font weight (normal, bold, etc.)
- Text color
- Alignment (left, center, right)
- Rotation

### Image Elements
- Size (width x height)
- Border radius
- Border style/color/width
- Rotation
- Opacity

### Barcode Options
- Width (bar thickness)
- Height
- Font size (for text below barcode)
- Margin
- Source variable (which field to encode)

### QR Code Options
- Size
- Margin
- Source variable (which field to encode)

## 📦 File Structure

```
component-sticker-builder/
├── components/           # UI components
│   ├── Canvas.jsx       # Main design canvas
│   ├── ToolBar.jsx      # Top toolbar with actions
│   ├── Sidebar.jsx      # Properties panel
│   ├── Controls.jsx     # Canvas controls
│   ├── DownloadViewer.jsx        # PDF preview
│   ├── BatchDownloadViewer.jsx   # Batch PDF preview
│   └── DraggableItem.jsx         # Draggable elements
├── constants/           # Constants and definitions
│   ├── variables.ts     # Component variable definitions
│   ├── pdf.ts          # PDF settings and paper sizes
│   └── index.ts        # Centralized exports
├── pages/              # Main pages
│   ├── Editor.jsx      # Main editor interface
│   ├── BatchPrintStickers.tsx    # Batch printing
│   └── TemplateManagement.tsx    # Template management
├── utils/              # Utility functions
│   └── barcodeGenerator.js       # Barcode generation
├── fonts/              # Font resources
└── index.js            # Main export file
```

## 🔧 Technical Details

### Dependencies
- React
- PrimeReact (UI components)
- jsPDF (PDF generation)
- html2canvas (Canvas to image conversion)
- JsBarcode (Barcode generation)
- QRCode (QR code generation)

### Data Sources
- GraphQL queries for component data
- Neo4j graph database
- MinIO for image storage

### Export Format
- PDF with embedded fonts
- Vector graphics where possible
- High-resolution images (300 DPI recommended)
- Supports custom page sizes

## 🌟 Best Practices

1. **Template Design**
   - Keep important info in the center
   - Leave margins for cutting/trimming
   - Use high-contrast colors for readability
   - Test print before batch production

2. **Variable Usage**
   - Always include unique identifier (serialNo or barCode)
   - Add location info for easy tracking
   - Include warranty dates for maintenance planning
   - Use QR/barcodes for quick scanning

3. **Batch Printing**
   - Filter components logically (by location, system)
   - Preview before printing
   - Use consistent templates across component types
   - Save templates for different equipment categories

## 📝 GraphQL Integration

The Component Sticker Builder integrates with:
- `AssetServerComponent` - Main component data
- `AssetFacilityStructure` - Location information
- `AssetSystem` - System relationships
- `ContactVirtual` - Creator and warranty contacts
- `BrandModel` - Brand and model information
- `DurationUnit` - Warranty duration units

## 🐛 Troubleshooting

**Issue**: Barcode not generating
- **Solution**: Ensure barCode or serialNo field is not empty
- Use alphanumeric characters only

**Issue**: PDF export cuts off elements
- **Solution**: Keep elements within page boundaries
- Check element positioning in preview

**Issue**: Template not saving
- **Solution**: Verify GraphQL mutation is configured
- Check network connectivity
- Ensure user has proper permissions

## 🔜 Future Enhancements

- [ ] Multi-language support
- [ ] More barcode formats (QR, DataMatrix, etc.)
- [ ] Cloud template library
- [ ] Advanced layout tools (alignment, distribution)
- [ ] Image editing capabilities
- [ ] CSV import for batch data
- [ ] Print directly from browser

## 📄 License

Part of the IFM (Integrated Facility Management) system.

## 🤝 Support

For issues or questions:
- Check the documentation
- Review example templates
- Contact development team

---

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Component Type**: Asset Management - Labeling System
