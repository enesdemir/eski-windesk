# Space Sticker Builder

A visual designer for creating stickers and labels for spaces (rooms, areas) and assets within a facility management system.

## Overview

The Space Sticker Builder is a copy of the ID Card Builder, adapted specifically for designing stickers and labels for physical spaces like:
- Meeting rooms
- Offices
- Storage areas
- Common areas
- Equipment and assets

## Features

- **Visual Designer**: Drag-and-drop interface for designing stickers
- **Variable System**: Dynamic fields that populate with space data
- **Multiple Formats**: Support for various sticker sizes (door plates, wall signs, etc.)
- **QR & Barcode**: Generate scannable codes for space identification
  - **NEW**: Choose any text variable as the data source for QR codes and barcodes
  - Customize size, margins, and other code properties
  - Real-time preview and regeneration
- **PDF Export**: Download stickers as print-ready PDFs
- **Template System**: Save and reuse sticker designs
  - **NEW**: Save templates to database with custom names
  - Automatic background image upload to MinIO
  - GraphQL integration for template storage
  - See [SAVE_TEMPLATE_GUIDE.md](./SAVE_TEMPLATE_GUIDE.md) for details

## Available Variables

The following variables can be used in your sticker designs:

### Text Variables
- `{{spaceName}}` - Name of the space/room
- `{{spaceCode}}` - Unique identification code
- `{{spaceType}}` - Category or type of space
- `{{floor}}` - Floor number or name
- `{{building}}` - Building name or identifier
- `{{capacity}}` - Maximum capacity
- `{{area}}` - Space area in square meters
- `{{department}}` - Department managing the space

### Image Variables
- `{{spaceImage}}` - Photo of the space
- `{{facilityLogo}}` - Organization/facility logo

### Code Variables
- `{{qr}}` - QR code for space identification (variable source selectable)
- `{{barcode}}` - Barcode for space identification (variable source selectable)

**New!** QR codes and barcodes can now generate from any text variable. See [QR_BARCODE_VARIABLE_GUIDE.md](./QR_BARCODE_VARIABLE_GUIDE.md) for details.

## Sticker Sizes

Predefined sizes include:
- **Small Sticker**: 50 × 30 mm
- **Medium Sticker**: 70 × 50 mm
- **Large Sticker**: 100 × 70 mm
- **Door Plate**: 200 × 100 mm
- **Wall Sign**: 300 × 150 mm
- **Square**: 100 × 100 mm
- **Custom**: Define your own dimensions

## Usage

1. **Choose a size**: Select a predefined size or create a custom dimension
2. **Add elements**: Use the toolbar to add text, images, and variables
3. **Design**: Position and style elements using the canvas and sidebar
4. **Save template**: Save your design for reuse
5. **Export**: Download as PDF with actual space data

## Keyboard Shortcuts

- `+/=`: Increase font size or image size
- `-/_`: Decrease font size or image size
- `Delete/Backspace`: Delete selected element
- `Arrow Keys`: Move element (1px)
- `Shift + Arrow Keys`: Move element (10px)
- `Ctrl + C`: Copy element
- `Ctrl + V`: Paste element
- `Ctrl + D`: Duplicate element

## Components

- **Editor**: Main page component
- **Canvas**: Design canvas with drag-and-drop
- **Toolbar**: Tools for adding elements
- **Sidebar**: Properties panel for selected elements
- **Controls**: Zoom and view controls
- **DownloadViewer**: PDF preview and download

## TODO

- [ ] Create GraphQL mutation for space sticker templates
- [ ] Integrate with space/facility services
- [ ] Add template library/management
- [ ] Implement batch printing for multiple spaces
- [ ] Add more predefined sticker layouts
- [ ] Support for multi-language stickers

## Differences from ID Card Builder

| Feature | ID Card Builder | Space Sticker Builder |
|---------|----------------|---------------------|
| Target | Employee cards | Space/room stickers |
| Variables | Employee data (name, ID, photo) | Space data (name, code, capacity) |
| Sizes | Card sizes (ID, badge) | Sticker sizes (plates, signs) |
| Primary Use | Employee identification | Space identification & wayfinding |
| Barcode Default | Employee ID | Space code |

## Notes

- Templates are currently saved to localStorage (pending backend integration)
- Background images are uploaded to Minio storage
- PDF generation uses jsPDF library
- Barcodes use JsBarcode library (CODE128 format)
