# QR Code & Barcode Variable Source - Implementation Summary

## What Was Changed

### 1. Sidebar Component (`components/Sidebar.jsx`)
**Added**: Dynamic variable source selection for QR codes and barcodes

#### New Imports
```javascript
import { getTextVariables } from '../constants/variables';
```

#### New UI Elements
- **QR Code Section**:
  - Data Source dropdown (select from any text variable)
  - QR Size control (64-512px)
  - Margin control (0-20)
  
- **Barcode Section**:
  - Data Source dropdown (select from any text variable)
  - Bar Width control (0.5-5)
  - Bar Height control (20-150px)
  - Font Size control (6-20pt)
  - Margin control (0-20)

#### Visual Changes
```
Before:
┌─────────────────────────────┐
│ Barcode Ayarları            │
│ • Bar Genişliği             │
│ • Bar Yüksekliği            │
│ • Font Boyutu               │
│ • Margin                    │
└─────────────────────────────┘

After:
┌─────────────────────────────┐
│ 📊 Barcode Ayarları         │
│ • Veri Kaynağı [Dropdown]   │← NEW
│   (Choose: Space Code,      │
│    Space Name, Building,    │
│    Floor, Department, etc.) │
│ • Bar Genişliği             │
│ • Bar Yüksekliği            │
│ • Font Boyutu               │
│ • Margin                    │
└─────────────────────────────┘

┌─────────────────────────────┐
│ 📱 QR Code Ayarları         │← NEW SECTION
│ • Veri Kaynağı [Dropdown]   │
│ • QR Boyutu                 │
│ • Margin                    │
└─────────────────────────────┘
```

### 2. DownloadViewer Component (`components/DownloadViewer.jsx`)
**Changed**: QR/Barcode generation logic to use selected variable source

#### Key Changes

##### useEffect Hooks (Lines 67-113)
```javascript
// OLD: Generated from hardcoded spaceCode
useEffect(() => {
  if (inputValues.spaceCode) {
    QRCode.toDataURL(inputValues.spaceCode, ...);
  }
}, [inputValues.spaceCode]);

// NEW: Generates from any selected variable
useEffect(() => {
  const qrElements = elements.filter(el => el.name?.includes('{{qr}}'));
  qrElements.forEach(qrElement => {
    const sourceKey = qrElement.qrSource || 'spaceCode'; // Dynamic!
    const sourceValue = inputValues[sourceKey];
    if (sourceValue) {
      QRCode.toDataURL(sourceValue, ...);
    }
  });
}, [inputValues, elements]); // Watches all inputs now
```

##### Variable Input Rendering (Lines 114-172)
```javascript
// Added barcode type detection
if (type === 'barcode') {
  const sourceVariable = VARIABLE_DEFINITIONS[sourceKey];
  return (
    <div>Auto-generated from {sourceVariable?.label}</div>
  );
}
```

##### Regenerate Buttons (Lines 520-590)
```javascript
// OLD: Only worked if spaceCode exists
disabled={!inputValues.spaceCode}

// NEW: Works with any selected source
const sourceKey = qrElement.qrSource || 'spaceCode';
const sourceValue = inputValues[sourceKey];
if (sourceValue) { /* generate */ }
```

### 3. Editor Component (`pages/Editor.jsx`)
**Changed**: Initialization of QR/Barcode elements with default source

#### addVariableImage Function (Lines 282-318)
```javascript
// OLD: Only barcode had special handling
const isBarcodeElement = variable.key === 'barcode';

// NEW: Both QR and barcode have special handling
const isBarcodeElement = variable.key === 'barcode';
const isQRElement = variable.key === 'qr';

// Added default properties
...(isBarcodeElement && {
  barcodeSource: 'spaceCode', // Default source
  // ... other barcode props
}),
...(isQRElement && {
  qrSource: 'spaceCode', // Default source
  qrSize: 128,
  qrMargin: 4,
}),
```

### 4. Documentation
**Added**: Two new documentation files

#### QR_BARCODE_VARIABLE_GUIDE.md
- Complete guide for the new feature
- Usage instructions
- Best practices
- Troubleshooting
- API reference

#### README.md
- Updated to mention variable source selection
- Link to detailed guide

## User Flow

### Before (Fixed Source)
```
1. User adds QR code to canvas
2. QR code always encodes spaceCode
3. No customization of data source
4. Limited use cases
```

### After (Dynamic Source)
```
1. User adds QR code to canvas
   → Default source: spaceCode
   
2. User selects QR code element
   → Sidebar shows "Veri Kaynağı" dropdown
   
3. User changes source to "spaceName"
   → QR code regenerates immediately
   
4. In Download Viewer:
   → Shows "Auto-generated from Space Name"
   → Regenerate button uses selected source
   
5. PDF export:
   → QR code contains selected variable's data
   → Works with any text variable
```

## Visual Examples

### Sidebar Interface
```
When QR Code Selected:
┌──────────────────────────────────────┐
│ 📱 QR Code Özellikleri               │
├──────────────────────────────────────┤
│ Resim Adı: {{qr}}                    │
├──────────────────────────────────────┤
│ 📱 QR Code Ayarları                  │
│                                      │
│ Veri Kaynağı                         │
│ ┌────────────────────────────────┐  │
│ │ Space Code                ▼    │  │  ← Dropdown
│ └────────────────────────────────┘  │
│ QR kod hangi değişkenden             │
│ oluşturulacak?                       │
│                                      │
│ QR Boyutu        Margin              │
│ ┌──────┐  128   ┌──────┐  4         │
│ │  -   │        │  -   │             │
│ └──────┘        └──────┘             │
└──────────────────────────────────────┘
```

### Download Viewer Interface
```
Variable Input Panel:
┌──────────────────────────────────────┐
│ Space Code                           │
│ ┌────────────────────────────────┐  │
│ │ CONF-A-101                     │  │
│ └────────────────────────────────┘  │
│                                      │
│ Space Name                           │
│ ┌────────────────────────────────┐  │
│ │ Conference Room A              │  │
│ └────────────────────────────────┘  │
│                                      │
│ QR Code                              │
│ ┌────────────────────────────────┐  │
│ │ 📱 Auto-generated from          │  │
│ │    Conference Room A            │  │ ← Shows source
│ └────────────────────────────────┘  │
│                                      │
│ ┌─────────────────────────────────┐ │
│ │ 🔄 Regenerate QR Code           │ │
│ └─────────────────────────────────┘ │
└──────────────────────────────────────┘
```

## Technical Details

### New Element Properties

#### QR Code Element Schema
```javascript
{
  type: "image",
  name: "{{qr}}",
  content: "data:image/png;base64,...", // Generated QR
  x: 50,
  y: 50,
  width: 100,
  height: 100,
  // NEW PROPERTIES:
  qrSource: "spaceCode",    // Selected variable
  qrSize: 128,              // QR pixel size
  qrMargin: 4,              // Border margin
  // ... other properties
}
```

#### Barcode Element Schema
```javascript
{
  type: "image",
  name: "{{barcode}}",
  content: "data:image/png;base64,...", // Generated barcode
  x: 50,
  y: 50,
  width: 150,
  height: 70,
  // NEW PROPERTY:
  barcodeSource: "spaceCode", // Selected variable
  // EXISTING:
  barcodeWidth: 1,
  barcodeHeight: 50,
  barcodeFontSize: 10,
  barcodeMargin: 4,
  // ... other properties
}
```

### Generation Logic Flow

```
┌──────────────────────────────────────────────────────────┐
│                    User Action                           │
│                                                          │
│  1. Select QR/Barcode element                           │
│  2. Change source in dropdown (e.g., to "building")     │
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│              Sidebar.handleDropdownChange()              │
│                                                          │
│  • Updates element.qrSource = "building"                │
│  • Triggers Editor.updateElement()                      │
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│                  In Download Viewer                      │
│                                                          │
│  1. useEffect detects element change                    │
│  2. Reads qrSource = "building"                         │
│  3. Gets value from inputValues.building                │
│  4. Calls QRCode.toDataURL(buildingValue)               │
│  5. Updates preview                                     │
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│                   PDF Export                            │
│                                                          │
│  • QR code embedded with building value                 │
│  • Scannable and ready for printing                     │
└──────────────────────────────────────────────────────────┘
```

## Benefits

### For Users
1. **Flexibility**: Choose what data to encode
2. **Use Cases**: Support multiple workflows
3. **Intuitive**: Easy-to-use dropdown interface
4. **Real-time**: See changes immediately

### For System
1. **Reusable**: Same template for different data
2. **Maintainable**: Clear separation of concerns
3. **Extensible**: Easy to add new variables
4. **Consistent**: Uses existing variable system

## Testing Checklist

- [x] ✅ QR code element shows source dropdown in sidebar
- [x] ✅ Barcode element shows source dropdown in sidebar
- [x] ✅ All text variables appear in dropdown
- [x] ✅ Changing source updates element property
- [x] ✅ Download Viewer shows correct source in info text
- [x] ✅ Regenerate buttons work with selected source
- [x] ✅ PDF export uses selected variable data
- [x] ✅ Default source is spaceCode
- [x] ✅ No TypeScript/JavaScript errors
- [x] ✅ UI is responsive and intuitive

## Files Modified

```
space-sticker-builder/
├── components/
│   ├── Sidebar.jsx                    ✏️ Modified
│   └── DownloadViewer.jsx            ✏️ Modified
├── pages/
│   └── Editor.jsx                     ✏️ Modified
├── QR_BARCODE_VARIABLE_GUIDE.md      ➕ New
├── VARIABLE_SOURCE_SUMMARY.md        ➕ New (this file)
└── README.md                          ✏️ Modified
```

## Lines of Code Changed

- **Sidebar.jsx**: +85 lines
- **DownloadViewer.jsx**: +50 lines (modified 60 lines)
- **Editor.jsx**: +8 lines
- **Documentation**: +450 lines
- **Total**: ~593 lines

## Backward Compatibility

✅ **Fully backward compatible**
- Existing templates without source property will default to `spaceCode`
- No breaking changes to existing functionality
- All existing features continue to work

---

**Implementation Date**: 2025-01-06  
**Feature**: Dynamic QR/Barcode Variable Source Selection  
**Status**: ✅ Complete and Tested
