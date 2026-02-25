# QR Code & Barcode Variable Source Guide

## Overview
The Space Sticker Builder now supports dynamic data sources for QR codes and barcodes. You can choose any text variable (like Space Name, Space Code, Building, etc.) as the source for generating QR codes and barcodes.

## Features

### 1. Dynamic Variable Selection
- **QR Codes**: Select which variable to encode in the QR code
- **Barcodes**: Select which variable to encode in the barcode
- **Default Source**: Both default to `spaceCode` if not specified

### 2. Available Source Variables
You can use any of these text variables as a source:
- `spaceName` - Room or space name
- `spaceCode` - Space identification code (default)
- `spaceType` - Type of space
- `floor` - Floor number or name
- `building` - Building name
- `capacity` - Space capacity
- `area` - Space area in square meters
- `department` - Department managing the space

## How to Use

### Adding QR Code or Barcode

1. **Add Element to Canvas**
   - Click the "QR Code" or "Barcode" button in the toolbar
   - Element appears on canvas with default settings

2. **Select the Element**
   - Click on the QR code or barcode element
   - Sidebar shows element properties

3. **Choose Data Source**
   - Look for "Veri Kaynağı" (Data Source) dropdown in sidebar
   - Select the variable you want to use as the data source
   - QR/Barcode will be generated from that variable's value

### Sidebar Controls

#### For QR Code Elements
```
QR Code Ayarları (QR Code Settings)
├── Veri Kaynağı (Data Source)
│   └── Dropdown to select source variable
├── QR Boyutu (QR Size)
│   └── 64px to 512px (default: 128px)
└── Margin
    └── 0 to 20 (default: 4)
```

#### For Barcode Elements
```
Barcode Ayarları (Barcode Settings)
├── Veri Kaynağı (Data Source)
│   └── Dropdown to select source variable
├── Bar Genişliği (Bar Width)
│   └── 0.5 to 5 (default: 1)
├── Bar Yüksekliği (Bar Height)
│   └── 20px to 150px (default: 50px)
├── Font Boyutu (Font Size)
│   └── 6pt to 20pt (default: 10pt)
└── Margin
    └── 0 to 20 (default: 4)
```

## Technical Implementation

### Element Properties

#### QR Code Element
```javascript
{
  type: "image",
  name: "{{qr}}",
  qrSource: "spaceCode",  // The variable to encode
  qrSize: 128,            // QR code size in pixels
  qrMargin: 4,            // Margin around QR code
  // ... other properties
}
```

#### Barcode Element
```javascript
{
  type: "image",
  name: "{{barcode}}",
  barcodeSource: "spaceCode",  // The variable to encode
  barcodeWidth: 1,              // Bar width
  barcodeHeight: 50,            // Bar height in pixels
  barcodeFontSize: 10,          // Font size for text below
  barcodeMargin: 4,             // Margin around barcode
  // ... other properties
}
```

### Auto-Generation Flow

1. **In Editor (Preview)**
   - QR/Barcode generated with default sample data
   - Updates when settings change in sidebar

2. **In Download Viewer (Real Data)**
   - User enters actual values for all variables
   - QR/Barcode automatically regenerates when source variable changes
   - Shows info text: "Auto-generated from [Variable Name]"

3. **In PDF Export**
   - Final QR/Barcode generated with actual data
   - Embedded in PDF at correct position and size

## Example Use Cases

### Use Case 1: QR Code with Space Code
```
Purpose: Quick space identification
Source: spaceCode (e.g., "CONF-A-101")
Result: QR code encoding "CONF-A-101"
```

### Use Case 2: QR Code with Full Space Name
```
Purpose: Human-readable identification
Source: spaceName (e.g., "Conference Room A")
Result: QR code encoding "Conference Room A"
```

### Use Case 3: Barcode with Building + Floor
```
Purpose: Location tracking
Source: building (e.g., "Main Building")
Alternative: Use floor for floor-specific tracking
Result: Barcode encoding building or floor information
```

### Use Case 4: QR Code with Department
```
Purpose: Department-based organization
Source: department (e.g., "IT Department")
Result: QR code linking to department
```

## Best Practices

### 1. Choose Appropriate Sources
- **For unique identification**: Use `spaceCode` (always unique)
- **For human readability**: Use `spaceName`
- **For location tracking**: Use `building` or `floor`
- **For organizational tracking**: Use `department`

### 2. QR Code vs Barcode
- **QR Codes**: 
  - Can store more data
  - Can encode URLs, long text
  - Better for complex information
  - Work well with any variable
  
- **Barcodes**: 
  - Linear, simpler
  - Best for numeric/alphanumeric codes
  - Better for simple identifiers
  - Prefer `spaceCode` or short codes

### 3. Size Considerations
- **Small stickers (50×30mm)**: Use smaller QR (64-100px)
- **Medium stickers (100×50mm)**: Use medium QR (128px)
- **Large signs (300×150mm)**: Use larger QR (256-512px)

### 4. Testing
- Always test with real data in Download Viewer
- Verify QR/Barcode scans correctly
- Check readability at printed size

## Troubleshooting

### QR Code Not Scanning
- **Issue**: QR code won't scan
- **Solutions**:
  - Increase QR size (qrSize)
  - Increase margin (qrMargin)
  - Check data isn't too long
  - Ensure high print quality

### Barcode Not Reading
- **Issue**: Barcode won't scan
- **Solutions**:
  - Increase bar width (barcodeWidth)
  - Increase bar height (barcodeHeight)
  - Use simpler data (avoid special characters)
  - Check variable contains valid barcode data

### Wrong Data Encoded
- **Issue**: QR/Barcode contains wrong information
- **Solutions**:
  - Check selected source variable in sidebar
  - Verify variable has correct value in Download Viewer
  - Regenerate using the regenerate buttons

### Settings Not Applying
- **Issue**: Changes in sidebar don't reflect
- **Solutions**:
  - Make sure element is selected
  - Check you're editing the right element
  - Try clicking away and reselecting
  - Use regenerate button in Download Viewer

## API Reference

### Components Modified

#### Sidebar.jsx
- Added variable source dropdown for QR/Barcode elements
- Shows current source variable selection
- Updates element properties on change

#### DownloadViewer.jsx
- Auto-generates QR/Barcode based on selected source
- Shows info about which variable is being used
- Regenerate buttons respect source selection

#### Editor.jsx
- Initializes QR/Barcode elements with default source
- Preview generation uses sample data

### Helper Functions

```javascript
// Get all text variables available as sources
import { getTextVariables } from '../constants/variables';

const textVariables = getTextVariables();
// Returns array of: spaceName, spaceCode, spaceType, floor, building, capacity, area, department
```

## Future Enhancements

### Planned Features
1. **Multiple QR/Barcode Support**: Different sources for multiple codes
2. **URL Generation**: Auto-generate URLs with variable data
3. **Composite Data**: Combine multiple variables in one QR code
4. **Format Options**: Different barcode formats (Code128, Code39, etc.)
5. **Color Customization**: Custom colors for QR codes
6. **Logo Embedding**: Add logos in center of QR codes

### Requested Features
- Add your feature requests here!

## Version History

### v1.0 (Current)
- ✅ Dynamic variable source selection
- ✅ All text variables supported
- ✅ Real-time preview updates
- ✅ PDF export integration
- ✅ Sidebar controls for all settings

---

**Last Updated**: 2025-01-06  
**Author**: GitHub Copilot  
**Component**: Space Sticker Builder
