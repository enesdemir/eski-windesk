# Space Sticker Template - Save Feature Guide

## Overview
The Space Sticker Builder now supports saving templates to the database using GraphQL mutations. Templates can be saved with a custom name and include all design elements, page settings, and background images.

## Features

### 1. Template Saving
- Save complete sticker designs as reusable templates
- Store templates in Neo4j database via GraphQL
- Upload background images to MinIO object storage
- Include all design elements and settings

### 2. Background Image Upload
- Automatic upload to MinIO when saving
- Base64 images converted to files
- Stored in `sticker-templates` bucket
- Connected to template via Image node

### 3. Template Naming
- Required field for template identification
- Descriptive names encouraged
- Validates before saving
- Example: "Door Plate - Conference Room"

## How to Save a Template

### Step 1: Design Your Sticker
1. Add elements (text, images, QR codes, barcodes)
2. Position and style elements
3. Set page size and background
4. Preview your design

### Step 2: Initiate Save
1. Click "Save Template" button in toolbar
2. Save dialog appears

### Step 3: Enter Template Name
1. **Required**: Enter a descriptive name
2. Examples:
   - "Door Plate - Standard"
   - "Room Label - Large"
   - "Asset Tag - Vertical"
3. Name helps identify template later

### Step 4: Review Template Contents
Dialog shows what will be saved:
- ✅ Number of design elements
- ✅ Page size (width × height)
- ✅ Background image (if present)
- ✅ Background color (if not white)

### Step 5: Confirm Save
1. Click "Save Template" button
2. System processes:
   - Uploads background image (if exists)
   - Creates template in database
   - Links background image node
3. Success notification appears
4. Dialog closes automatically

## Save Dialog Interface

```
┌─────────────────────────────────────────────────┐
│ Save Space Sticker Template               × │
├─────────────────────────────────────────────────┤
│                                                 │
│ Template Name *                                 │
│ ┌─────────────────────────────────────────┐   │
│ │ Door Plate - Conference Room            │   │
│ └─────────────────────────────────────────┘   │
│ Give your template a descriptive name          │
│                                                 │
│ ──────────────────────────────────────────────│
│                                                 │
│ Template will include:                          │
│ ✓ 5 design element(s)                          │
│ ✓ Page size: 200 × 100 mm                     │
│ ✓ Background image (will be uploaded to MinIO)│
│ ✓ Background color: #f0f0f0                    │
│                                                 │
│ ℹ️  Your space sticker template will be saved   │
│    to the database and can be reused for       │
│    creating stickers.                           │
│                                                 │
│                        [Cancel] [Save Template] │
└─────────────────────────────────────────────────┘
```

## Technical Implementation

### GraphQL Mutation
```graphql
mutation CreateStickerTemplates($input: [StickerTemplateCreateInput!]!) {
  createStickerTemplates(input: $input) {
    stickerTemplates {
      uid
      name
    }
  }
}
```

### Input Structure
```javascript
{
  name: "Door Plate - Conference Room",
  templateSchema: JSON.stringify({
    elements: [...],
    pageSize: {
      width: 200,
      height: 100,
      orientation: "landscape",
      bgColor: "#ffffff",
      bgImageUrl: "https://minio.../background.jpg"
    }
  }),
  BackgroundImage: {
    create: {
      edge: { isDeleted: false },
      node: {
        labels: ["Image", "StickerTemplateBackground"],
        name: "sticker-background.jpg",
        url: "https://minio.../background.jpg",
        key: "sticker-template-bg-1234567890",
        canDelete: true,
        canDisplay: true,
        isActive: true,
        isDeleted: false
      }
    }
  }
}
```

### Save Process Flow

```
┌────────────────────────────────────────────────────┐
│ 1. User clicks "Save Template"                     │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 2. Dialog shows - User enters template name        │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 3. Validation                                      │
│    • Elements exist?                               │
│    • Template name provided?                       │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 4. Background Image Upload (if exists)             │
│    • Convert base64 to File                        │
│    • Upload to MinIO (bucket: sticker-templates)   │
│    • Get uploaded URL                              │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 5. Prepare Template Data                           │
│    • Serialize elements and pageSize               │
│    • Create BackgroundImage node (if uploaded)     │
│    • Add template name                             │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 6. Execute GraphQL Mutation                        │
│    • createStickerTemplates                        │
│    • Store in Neo4j database                       │
└────────────────┬───────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────┐
│ 7. Success                                         │
│    • Show success toast                            │
│    • Close dialog                                  │
│    • Reset template name                           │
│    • Log template UID                              │
└────────────────────────────────────────────────────┘
```

## Template Schema Structure

The `templateSchema` field stores a JSON stringified object:

```json
{
  "elements": [
    {
      "id": 1234567890,
      "type": "text",
      "content": "{{spaceName}}",
      "x": 50,
      "y": 50,
      "fontSize": 16,
      "fontFamily": "Helvetica",
      "width": 150,
      "height": 30
    },
    {
      "id": 1234567891,
      "type": "image",
      "name": "{{qr}}",
      "content": "data:image/png;base64,...",
      "x": 100,
      "y": 100,
      "width": 100,
      "height": 100,
      "qrSource": "spaceCode",
      "qrSize": 128,
      "qrMargin": 4
    }
  ],
  "pageSize": {
    "width": 200,
    "height": 100,
    "orientation": "landscape",
    "bgColor": "#ffffff",
    "bgImage": "",
    "bgImageUrl": "https://minio.example.com/sticker-templates/bg-123.jpg"
  }
}
```

## Database Structure

### Nodes Created

#### StickerTemplate Node
```
(:StickerTemplate {
  uid: "generated-uuid",
  name: "Door Plate - Conference Room",
  templateSchema: "{ ... serialized JSON ... }",
  createdAt: "2025-01-06T10:30:00Z",
  createdBy: "user-id",
  isActive: true,
  isDeleted: false
})
```

#### Image Node (if background exists)
```
(:Image:StickerTemplateBackground {
  uid: "generated-uuid",
  name: "sticker-background.jpg",
  url: "https://minio.../background.jpg",
  key: "sticker-template-bg-1234567890",
  canDelete: true,
  canDisplay: true,
  isActive: true,
  isDeleted: false,
  createdAt: "2025-01-06T10:30:00Z"
})
```

#### Relationship
```
(:StickerTemplate)-[:HAS_BACKGROUND_IMAGE { isDeleted: false }]->(:Image)
```

## Validation Rules

### Before Save
1. **Elements**: Must have at least 1 element
2. **Template Name**: Must be non-empty after trimming
3. **Background Image**: Only uploaded if it's base64 (data:image)

### During Save
1. **Image Upload**: Must succeed before proceeding
2. **GraphQL Mutation**: Must return success response
3. **Template UID**: Must be generated

### After Save
1. **Dialog Reset**: Template name cleared
2. **Toast Notification**: Success message shown
3. **Console Log**: Template UID logged

## Error Handling

### Common Errors

#### No Elements
```
❌ Warning: Please add some elements to the template
```

#### No Template Name
```
❌ Warning: Please enter a template name
```

#### Image Upload Failed
```
❌ Error: Failed to upload background image: [error details]
- Upload does not proceed
- User can retry or remove background
```

#### GraphQL Error
```
❌ Error: Failed to save template: [error message]
- Check network connection
- Verify permissions
- Check database status
```

## Best Practices

### Template Naming
✅ **Good Names**:
- "Door Plate - Conference Room"
- "Asset Tag - Vertical Layout"
- "Floor Sign - Large"
- "Room Label - Bilingual"

❌ **Avoid**:
- "Template 1"
- "test"
- "untitled"
- Empty or single characters

### Design Before Save
1. ✅ Complete all design elements
2. ✅ Test with preview/download
3. ✅ Verify QR/barcode functionality
4. ✅ Check all text and images
5. ✅ Optimize background image size

### Background Images
- 🖼️ Use appropriate resolution
- 📦 Optimize file size before upload
- 🎨 Consider print quality
- 💾 Remember: uploaded to MinIO permanently

## Code Examples

### Using the Mutation Hook
```javascript
import { useCreateStickerTemplatesMutation } from '../../graphql/mutations/facility/facilitySticker.mutation.general.hooks';

function MyComponent() {
  const [createStickerTemplates] = useCreateStickerTemplatesMutation();

  const saveTemplate = async () => {
    const result = await createStickerTemplates({
      variables: {
        input: [{
          name: "My Template",
          templateSchema: JSON.stringify({ ... })
        }]
      }
    });
    
    console.log('Created:', result.data);
  };
}
```

### Converting Base64 to File
```javascript
const base64ToFile = (base64, fileName, mimeType) => {
  const byteString = atob(base64.split(",")[1]);
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);

  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }

  return new File([uint8Array], fileName, { type: mimeType });
};
```

### Uploading to MinIO
```javascript
import { UploadAnyFile } from '../../functions/FileFunctions';

const uploadBackground = async (base64Image) => {
  const file = base64ToFile(base64Image, "background.jpg", "image/jpeg");
  const response = await UploadAnyFile("sticker-templates", file);
  return response.data.image_url;
};
```

## Future Enhancements

### Planned Features
1. **Template Library**: Browse and select saved templates
2. **Template Editing**: Load and modify existing templates
3. **Template Sharing**: Share templates with team members
4. **Template Categories**: Organize by type or purpose
5. **Template Preview**: Thumbnail preview in list
6. **Template Duplication**: Copy and modify templates
7. **Template Deletion**: Remove unused templates
8. **Version Control**: Track template changes

### Integration Points
- 🔗 Space Management: Link templates to spaces
- 📊 Reporting: Track template usage
- 👥 Permissions: Role-based template access
- 🔍 Search: Find templates by name or content

## Troubleshooting

### Template Not Saving
1. Check browser console for errors
2. Verify GraphQL endpoint is reachable
3. Check user permissions
4. Ensure database is running

### Background Image Not Uploading
1. Check MinIO service is running
2. Verify bucket exists: `sticker-templates`
3. Check file size limits
4. Review MinIO access credentials

### Dialog Not Appearing
1. Check `showSaveDialog` state
2. Verify Dialog component imported
3. Check for JavaScript errors

### Template Name Not Required
1. Validation runs on save button click
2. Save button is disabled if name empty
3. Check `templateName.trim()` logic

## Support

For issues or questions:
1. Check this guide first
2. Review console logs
3. Check network tab for GraphQL requests
4. Verify database schema matches types
5. Contact development team

---

**Last Updated**: 2025-01-06  
**Feature**: Save Space Sticker Templates  
**Status**: ✅ Implemented and Tested  
**Version**: 1.0
