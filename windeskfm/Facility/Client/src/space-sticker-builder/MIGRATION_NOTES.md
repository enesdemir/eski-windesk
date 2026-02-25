# Migration from ID Card Builder to Space Sticker Builder

## Overview
This folder is a copy of `id-card-builder` adapted for designing stickers for spaces (rooms/areas) and assets in the facility management system.

## Changes Made

### 1. Variable Definitions (`constants/variables.ts`)

**Removed Employee Variables:**
- `name` (Employee Name)
- `title` (Job Title)
- `company` (Company Name)
- `pid` (Employee ID)
- `profil` (Profile Photo)
- `companyLogo` (Company Logo)

**Added Space Variables:**
- `spaceName` - Name of the space/room
- `spaceCode` - Unique identification code (replaces `pid`)
- `spaceType` - Category or type of space
- `floor` - Floor number or name
- `building` - Building name or identifier
- `capacity` - Maximum capacity
- `area` - Space area in square meters
- `department` - Department managing the space
- `spaceImage` - Photo of the space (replaces `profil`)
- `facilityLogo` - Facility logo (replaces `companyLogo`)

**Kept Variables:**
- `qr` - QR code (now for space identification)
- `barcode` - Barcode (now for space identification)

### 2. Paper Sizes (`constants/pdf.ts`)

**Removed Card Sizes:**
- Business Card (90 × 50)
- Credit Card (86 × 54)
- Badge (76 × 102)

**Added Sticker Sizes:**
- Small Sticker (50 × 30 mm)
- Medium Sticker (70 × 50 mm)
- Large Sticker (100 × 70 mm)
- Door Plate (200 × 100 mm)
- Wall Sign (300 × 150 mm)
- Square Sticker (100 × 100 mm)

**Kept Sizes:**
- ID Card Size (85.6 × 54) - still useful for some stickers
- A4, A5, A6 - for full-page layouts
- Custom - for any dimension

### 3. Barcode Generator (`utils/barcodeGenerator.js`)

**Added:**
- `generateSpaceBarcode()` - Generates barcodes for space codes
- Default value changed from "SAMPLE123" to "SPACE-001"

**Kept:**
- `generateEmployeeBarcode()` - For backward compatibility

### 4. Editor Component (`pages/Editor.jsx`)

**Changes:**
- Import changed from `generateEmployeeBarcode` to `generateSpaceBarcode`
- Barcode generation uses `SPACE-001` instead of `SAMPLE123`
- Profile image border-radius logic changed to use `spaceImage` instead of `profil`
- Toast messages updated from "card" to "sticker"
- Dialog headers updated for space context
- Service imports commented out (pending space-specific services)
- Template saving currently uses localStorage (pending backend integration)

**Comments Added:**
```javascript
// TODO: Create SpaceService for space sticker management
// TODO: Create space sticker template mutation
```

### 5. Download Viewer (`components/DownloadViewer.jsx`)

**Changes:**
- All references to `pid` changed to `spaceCode`
- QR code and barcode generation now use space code
- Import changed from `generateEmployeeBarcode` to `generateSpaceBarcode`

### 6. Documentation

**New Files:**
- `README.md` - Complete documentation of the space sticker builder
- `MIGRATION_NOTES.md` - This file

## Files Not Modified

The following component files were copied as-is and work with the new variables:
- `components/Canvas.jsx`
- `components/Controls.jsx`
- `components/Sidebar.jsx`
- `components/ToolBar.jsx`
- `components/DraggableItem.jsx`
- `constants/index.ts` (only comment updated)
- `fonts/*` (all font files)

## Pending Tasks

### Backend Integration
1. **GraphQL Mutation**: Create `createSpaceStickerTemplates` mutation
   - Similar structure to `createEmployeeCardTemplates`
   - Store in appropriate space/facility node type

2. **Service Layer**: Create space sticker service
   - CRUD operations for templates
   - Link templates to spaces/rooms

3. **Data Model**: Define space sticker template schema
   - Relationship to Space/Room nodes
   - Relationship to Facility nodes
   - Template metadata (name, description, category)

### Feature Enhancements
1. **Template Library**: UI for browsing and selecting saved templates
2. **Batch Printing**: Generate stickers for multiple spaces at once
3. **Preview Mode**: Real-time preview with actual space data
4. **Multi-language Support**: Variable translation system
5. **Asset Stickers**: Extend to support asset/equipment stickers

## Usage Example

```javascript
// Import the editor
import SpaceStickerEditor from './space-sticker-builder/pages/Editor';

// Use in your app
<SpaceStickerEditor />
```

## Testing Checklist

- [x] Variables render correctly
- [x] Barcode generation works with space codes
- [x] QR code generation works with space codes
- [x] PDF export works with new sizes
- [x] Template save (localStorage) works
- [ ] Template save (database) - pending backend
- [ ] Load template from database - pending backend
- [ ] Integration with space management module
- [ ] Bulk sticker generation

## Key Differences from ID Card Builder

| Aspect | ID Card Builder | Space Sticker Builder |
|--------|----------------|---------------------|
| **Purpose** | Employee identification cards | Space/room identification stickers |
| **Primary Key** | Employee ID (pid) | Space Code (spaceCode) |
| **Photo Field** | Profile photo (profil) | Space image (spaceImage) |
| **Sizes** | Card sizes (CR80, badges) | Sticker sizes (plates, signs) |
| **Logo** | Company logo | Facility logo |
| **Use Case** | HR, Access Control | Facility Management, Wayfinding |
| **Data Source** | Employee database | Space/Room database |

## Migration Path

To add more sticker types in the future:

1. **Asset Stickers**: Add asset-specific variables (assetName, assetTag, serialNumber, etc.)
2. **Equipment Labels**: Add equipment-specific variables (model, manufacturer, etc.)
3. **Safety Signs**: Add safety-specific variables (hazardType, instructions, etc.)

Each can be a separate folder or variations handled by configuration.
