# Variable Comparison: ID Card Builder vs Space Sticker Builder

## Quick Reference

| Variable Key | ID Card Builder | Space Sticker Builder | Icon |
|--------------|-----------------|---------------------|------|
| `name` | ✅ Employee Name | ❌ | pi-user |
| `title` | ✅ Job Title | ❌ | pi-briefcase |
| `company` | ✅ Company Name | ❌ | pi-building |
| `pid` | ✅ Employee ID | ❌ | pi-id-card |
| `profil` | ✅ Profile Photo | ❌ | pi-image |
| `companyLogo` | ✅ Company Logo | ❌ | pi-building |
| **spaceName** | ❌ | ✅ Space Name | pi-home |
| **spaceCode** | ❌ | ✅ Space Code | pi-hashtag |
| **spaceType** | ❌ | ✅ Space Type | pi-tag |
| **floor** | ❌ | ✅ Floor | pi-sort-numeric-up |
| **building** | ❌ | ✅ Building | pi-building |
| **capacity** | ❌ | ✅ Capacity | pi-users |
| **area** | ❌ | ✅ Area | pi-clone |
| **department** | ❌ | ✅ Department | pi-sitemap |
| **spaceImage** | ❌ | ✅ Space Photo | pi-image |
| **facilityLogo** | ❌ | ✅ Facility Logo | pi-building |
| `qr` | ✅ QR Code (Employee) | ✅ QR Code (Space) | pi-qrcode |
| `barcode` | ✅ Barcode (Employee) | ✅ Barcode (Space) | pi-bars |

## Paper Sizes Comparison

| Size Name | ID Card Builder | Space Sticker Builder | Dimensions (mm) |
|-----------|-----------------|---------------------|-----------------|
| Custom | ✅ | ✅ | Variable |
| ID Card | ✅ | ✅ | 85.6 × 54 |
| Business Card | ✅ | ❌ | 90 × 50 |
| Credit Card | ✅ | ❌ | 86 × 54 |
| Badge | ✅ | ❌ | 76 × 102 |
| **Small Sticker** | ❌ | ✅ | 50 × 30 |
| **Medium Sticker** | ❌ | ✅ | 70 × 50 |
| **Large Sticker** | ❌ | ✅ | 100 × 70 |
| **Door Plate** | ❌ | ✅ | 200 × 100 |
| **Wall Sign** | ❌ | ✅ | 300 × 150 |
| **Square Sticker** | ❌ | ✅ | 100 × 100 |
| A6 | ✅ | ✅ | 105 × 148 |
| A5 | ✅ | ✅ | 148 × 210 |
| A4 | ✅ | ✅ | 210 × 297 |

## Function Comparison

| Function | ID Card Builder | Space Sticker Builder |
|----------|-----------------|---------------------|
| `generateEmployeeBarcode(pid)` | ✅ Primary | ✅ Fallback |
| `generateSpaceBarcode(spaceCode)` | ❌ | ✅ Primary |
| Default barcode value | "SAMPLE123" | "SPACE-001" |
| Default image for "profil" | Rounded (50% radius) | N/A |
| Default image for "spaceImage" | N/A | Slightly rounded (8px) |

## Use Case Matrix

### ID Card Builder - Best For:
- ✅ Employee identification cards
- ✅ Access control badges
- ✅ Staff credentials
- ✅ Visitor passes
- ✅ Membership cards
- ✅ HR documentation

### Space Sticker Builder - Best For:
- ✅ Room identification labels
- ✅ Door plates
- ✅ Wayfinding signs
- ✅ Space capacity signs
- ✅ Asset tags
- ✅ Equipment labels
- ✅ Area designations
- ✅ Floor directories

## Variable Mapping Guide

If you have employee card templates and want to adapt them for spaces:

| Employee Variable | → | Space Variable | Notes |
|------------------|---|----------------|-------|
| `{{name}}` | → | `{{spaceName}}` | Main identifier |
| `{{pid}}` | → | `{{spaceCode}}` | Unique code/ID |
| `{{title}}` | → | `{{spaceType}}` | Category/classification |
| `{{company}}` | → | `{{building}}` | Higher-level grouping |
| `{{profil}}` | → | `{{spaceImage}}` | Representative image |
| `{{companyLogo}}` | → | `{{facilityLogo}}` | Organization branding |
| N/A | → | `{{floor}}` | New field |
| N/A | → | `{{capacity}}` | New field |
| N/A | → | `{{area}}` | New field |
| N/A | → | `{{department}}` | New field |

## Code Generation Comparison

### QR Code Generation

**Both use same logic, different data:**

```javascript
// ID Card Builder
QRCode.toDataURL(inputValues.pid, options, callback);

// Space Sticker Builder  
QRCode.toDataURL(inputValues.spaceCode, options, callback);
```

### Barcode Generation

**Different default functions:**

```javascript
// ID Card Builder
generateEmployeeBarcode(inputValues.pid);

// Space Sticker Builder
generateSpaceBarcode(inputValues.spaceCode);
```

## Storage Keys

| Storage Type | ID Card Builder | Space Sticker Builder |
|--------------|-----------------|---------------------|
| localStorage templates | N/A (uses DB) | `spaceStickerTemplates` |
| Minio bucket | `card-templates` | `sticker-templates` |
| GraphQL mutation | `createEmployeeCardTemplates` | `createSpaceStickerTemplates` (TODO) |
| Node label | `CardTemplateBackground` | `StickerTemplateBackground` |

## Component Compatibility

All components are **100% compatible** between both builders:

- ✅ Canvas.jsx
- ✅ Controls.jsx  
- ✅ Sidebar.jsx
- ✅ ToolBar.jsx
- ✅ DraggableItem.jsx
- ✅ Font system

Only **variable definitions** and **default values** differ.

## Migration Checklist

To migrate from ID Card Builder to Space Sticker Builder:

- [x] Copy entire folder structure
- [x] Update variable definitions in `constants/variables.ts`
- [x] Update paper sizes in `constants/pdf.ts`
- [x] Add space barcode generator function
- [x] Update Editor.jsx references
- [x] Update DownloadViewer.jsx references
- [x] Create documentation (README, MIGRATION_NOTES, QUICK_START)
- [ ] Create backend GraphQL mutations
- [ ] Create space service layer
- [ ] Update routing/navigation
- [ ] Add to main menu
- [ ] Integration testing

## File Size Recommendations

### ID Card Builder (Employee Cards)
- Photo: 200×200px to 300×300px
- Logo: 120×40px to 200×60px
- QR Code: 100×100px minimum
- Barcode: 150×50px typical

### Space Sticker Builder (Space Stickers)
- Space Photo: 150×100px to 300×200px (landscape)
- Facility Logo: 120×40px to 200×60px
- QR Code: 60×60px minimum (for door plates: 80×80px)
- Barcode: 150×50px to 200×60px

## Print Recommendations

### ID Card Builder
- **Material**: PVC card stock (CR80)
- **Thickness**: 0.76mm (30 mil)
- **Finish**: Matte or glossy laminate
- **Corners**: Rounded (3mm radius)

### Space Sticker Builder
- **Material**: Vinyl sticker, acrylic plate, or aluminum
- **Thickness**: 1-3mm for plates, adhesive backing for stickers
- **Finish**: UV-resistant laminate for outdoor use
- **Mounting**: Adhesive backing, screws, or double-sided tape
