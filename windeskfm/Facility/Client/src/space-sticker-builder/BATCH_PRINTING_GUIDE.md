# Batch Printing Guide for Space Stickers

## Overview
The batch printing feature allows you to generate stickers for multiple spaces at once in a single multi-page PDF document.

## Files Created

### 1. BatchPrintStickers.tsx
**Location:** `src/space-sticker-builder/pages/BatchPrintStickers.tsx`

**Purpose:** Main page for batch printing interface

**Features:**
- Multi-select dropdown to choose spaces
- Template selection dropdown
- Preview of selected spaces
- Background image conversion from MinIO URLs

**GraphQL Queries Used:**
- `useGetSpacesQuery` - Fetches all spaces with details
- `useStickerTemplatesQuery` - Fetches saved sticker templates

**Key Functions:**
- `convertUrlToBase64` - Converts MinIO image URLs to base64 for PDF
- `handleGenerateStickers` - Triggers batch PDF generation

### 2. BatchDownloadViewer.jsx
**Location:** `src/space-sticker-builder/components/BatchDownloadViewer.jsx`

**Purpose:** Handles multi-page PDF generation

**Features:**
- Progress bar showing generation status
- Preview of template before generation
- List of spaces being processed
- QR code generation for each space
- Barcode generation for each space
- Background image support

**Key Functions:**
- `generatePDFForAllSpaces` - Main PDF generation loop
- `renderElementToPDF` - Renders each element to PDF with space data

**How It Works:**
1. Loops through all selected spaces
2. For each space:
   - Creates space-specific data (name, code, type, etc.)
   - Generates QR code based on selected source variable
   - Generates barcode based on selected source variable
   - Replaces all {{variable}} placeholders with actual space data
   - Adds a new page to PDF
   - Renders all elements (text, images, QR, barcode) to that page
3. Downloads single PDF with all pages

## Usage Flow

### Step 1: Select Spaces
1. Navigate to the batch printing page
2. Click on the "Select Spaces" dropdown
3. Use the search to find spaces by name
4. Check multiple spaces to include in batch

### Step 2: Select Template
1. Click on "Select Template" dropdown
2. Choose a previously saved template
3. The template preview will load

### Step 3: Generate PDF
1. Click "Generate Stickers" button
2. BatchDownloadViewer dialog opens showing:
   - Template preview
   - List of selected spaces
   - Progress bar
3. Wait for generation to complete
4. PDF automatically downloads

## Data Mapping

The following space properties are automatically mapped to variables:

| Variable | Space Property | Example |
|----------|---------------|---------|
| `{{spaceName}}` | space.name | "Meeting Room A" |
| `{{spaceCode}}` | space.key | "MR-001" |
| `{{spaceType}}` | space.floorOfSpace[0].blockOfFloor[0].buildingOfBlock[0].name | "Conference Room" |
| `{{floor}}` | space.floorOfSpace[0].name | "3rd Floor" |
| `{{building}}` | space.floorOfSpace[0].blockOfFloor[0].buildingOfBlock[0].name | "Main Building" |
| `{{qr}}` | Generated QR code | (image) |
| `{{barcode}}` | Generated barcode | (image) |

## Variable Sources for QR/Barcode

Each template can have QR and barcode elements configured to use different data sources:

**Available Sources:**
- Space Name
- Space Code
- Space Type
- Floor
- Building
- Capacity
- Area
- Department

**Configuration:**
Set these in the Editor when designing the template:
1. Select QR code element
2. Choose "QR Code Variable Source" from sidebar
3. Select barcode element
4. Choose "Barcode Variable Source" from sidebar

## Technical Details

### Multi-page PDF Generation

```javascript
for (let i = 0; i < spaces.length; i++) {
  const space = spaces[i];
  
  // Prepare space data
  const spaceData = {
    spaceName: space.name,
    spaceCode: space.key,
    // ... other properties
  };
  
  // Generate QR/Barcode for this space
  spaceData.qr = await generateQR(sourceValue);
  spaceData.barcode = generateBarcode(sourceValue);
  
  // Add new page (except first)
  if (i > 0) pdf.addPage();
  
  // Render all elements to this page
  for (const element of elements) {
    await renderElementToPDF(pdf, element, spaceData);
  }
}
```

### Background Image Handling

MinIO URLs are converted to base64:
```javascript
const convertUrlToBase64 = async (url) => {
  const response = await fetch(url);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
};
```

### Progress Tracking

Real-time progress updates during generation:
- Shows current space being processed
- Progress bar indicates completion percentage
- Spaces list highlights current item

## Integration

### Adding to Navigation

Add route in your routing configuration:
```javascript
{
  path: '/batch-print-stickers',
  component: BatchPrintStickers
}
```

Add menu item:
```javascript
{
  label: 'Batch Print Stickers',
  icon: 'pi pi-print',
  to: '/batch-print-stickers'
}
```

## Error Handling

- **No spaces selected:** Generate button is disabled
- **No template selected:** Generate button is disabled
- **QR/Barcode generation failure:** Logged to console, continues with other spaces
- **Image loading failure:** Logged to console, continues without that image

## Performance Considerations

- **Large batches:** Generation time increases linearly with number of spaces
- **High-resolution images:** May slow down PDF generation
- **QR code size:** Higher error correction and size increases generation time

**Recommendations:**
- Batch in groups of 20-50 spaces for optimal performance
- Use compressed background images
- Test template with single space first

## Future Enhancements

Potential improvements:
1. **Filters:** Add ability to filter spaces by floor, building, type
2. **Sorting:** Sort spaces alphabetically or by code
3. **Preview individual pages:** Show preview for each space before generation
4. **Export options:** Add CSV export of space data
5. **Print settings:** Configure PDF margins, orientation per space
6. **Batch saving:** Save batch configurations for repeat printing

## Troubleshooting

### Issue: Template not loading
- **Cause:** Template schema not found or corrupted
- **Solution:** Re-save the template from Editor

### Issue: QR codes not appearing
- **Cause:** QR source variable has no value
- **Solution:** Check space data has the selected source property

### Issue: PDF generation stuck
- **Cause:** Image loading timeout or network issue
- **Solution:** Check console for errors, reduce batch size

### Issue: Variables not replaced
- **Cause:** Space property path incorrect
- **Solution:** Verify space query returns expected data structure

## See Also

- [Variable Source Summary](./VARIABLE_SOURCE_SUMMARY.md) - QR/Barcode variable configuration
- [Save Template Guide](./SAVE_TEMPLATE_GUIDE.md) - How to create and save templates
- [Quick Reference](./QUICK_REFERENCE.md) - Quick start guide
