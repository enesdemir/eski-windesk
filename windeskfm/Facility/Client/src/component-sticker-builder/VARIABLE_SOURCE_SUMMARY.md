# Component Sticker Builder - Variable Source Summary

This document provides a comprehensive reference for all available variables in the Component Sticker Builder, including their data sources, usage examples, and formatting tips.

## 📋 Variable Categories

### 1. Basic Identification
### 2. Location Information  
### 3. System Information
### 4. Brand & Model
### 5. Warranty Information
### 6. Dates & Timestamps
### 7. Status & Classification
### 8. Creator Information
### 9. Media & Codes

---

## 1️⃣ Basic Identification Variables

### `{{name}}`
- **Label**: Component Name
- **Source**: `AssetServerComponent.name`
- **Type**: String
- **Example**: "Rooftop HVAC Unit A"
- **Usage**: Primary identifier, header text
- **Recommended Font**: 14-16pt, Bold
```graphql
assetServerComponents {
  name
}
```

### `{{assetIdentifier}}`
- **Label**: Asset Identifier
- **Source**: `AssetServerComponent.assetIdentifier`
- **Type**: String
- **Example**: "ASSET-2024-001"
- **Usage**: Unique asset ID for tracking
- **Format**: Usually follows organization's numbering scheme
```graphql
assetServerComponents {
  assetIdentifier
}
```

### `{{key}}`
- **Label**: Component Key
- **Source**: `AssetServerComponent.key`
- **Type**: String
- **Example**: "COMP-HVAC-RT-001"
- **Usage**: System-generated unique key
- **Format**: Internal database identifier
```graphql
assetServerComponents {
  key
}
```

### `{{serialNo}}`
- **Label**: Serial Number
- **Source**: `AssetServerComponent.serialNo`
- **Type**: String
- **Example**: "SN-12345678"
- **Usage**: Manufacturer's serial number
- **Recommended**: Include on all equipment tags
```graphql
assetServerComponents {
  serialNo
}
```

### `{{barCode}}`
- **Label**: Bar Code
- **Source**: `AssetServerComponent.barCode`
- **Type**: String
- **Example**: "BC-987654321"
- **Usage**: Barcode identifier for scanning
- **Note**: Different from visual barcode element
```graphql
assetServerComponents {
  barCode
}
```

### `{{tagNumber}}`
- **Label**: Tag Number
- **Source**: `AssetServerComponent.tagNumber`
- **Type**: String
- **Example**: "TAG-001"
- **Usage**: Physical tag identification
- **Common**: Used in asset inventories
```graphql
assetServerComponents {
  tagNumber
}
```

### `{{description}}`
- **Label**: Description
- **Source**: `AssetServerComponent.description`
- **Type**: String (Long text)
- **Example**: "Carrier 30RB series rooftop packaged air conditioning unit with 5-ton cooling capacity"
- **Usage**: Detailed component information
- **Recommended Font**: 9-10pt
```graphql
assetServerComponents {
  description
}
```

### `{{className}}`
- **Label**: Class Name
- **Source**: `AssetServerComponent.className`
- **Type**: String
- **Example**: "HVAC Equipment"
- **Usage**: Equipment classification
- **Standard**: OmniClass or similar taxonomy
```graphql
assetServerComponents {
  className
}
```

### `{{type}}`
- **Label**: Type
- **Source**: `AssetServerComponent.type`
- **Type**: String
- **Example**: "Cooling Unit"
- **Usage**: Specific component type
```graphql
assetServerComponents {
  type
}
```

---

## 2️⃣ Location Information Variables

### `{{locationName}}`
- **Label**: Location Name
- **Source**: `AssetServerComponent.locatedInFacilityStructures[0].name`
- **Type**: String
- **Example**: "Rooftop - Building A"
- **Usage**: Where component is installed
- **GraphQL Path**: Component → locatedInFacilityStructures → name
```graphql
assetServerComponents {
  locatedInFacilityStructures {
    name
  }
}
```

### `{{locationCode}}`
- **Label**: Location Code
- **Source**: `AssetServerComponent.locatedInFacilityStructures[0].code`
- **Type**: String
- **Example**: "LOC-RT-A"
- **Usage**: Location identifier code
```graphql
assetServerComponents {
  locatedInFacilityStructures {
    code
  }
}
```

### `{{floor}}`
- **Label**: Floor
- **Source**: Derived from facility structure hierarchy
- **Type**: String
- **Example**: "Roof", "3rd Floor", "Basement"
- **Usage**: Floor level where component is located
- **Note**: May require traversing facility structure relationships

### `{{building}}`
- **Label**: Building
- **Source**: Derived from facility structure hierarchy
- **Type**: String
- **Example**: "Main Building", "Building A"
- **Usage**: Building identification
- **Note**: May require traversing facility structure relationships

---

## 3️⃣ System Information Variables

### `{{systemName}}`
- **Label**: System Name
- **Source**: `AssetServerComponent.systemsSystemOf[0].name`
- **Type**: String
- **Example**: "HVAC System - Zone A"
- **Usage**: System this component belongs to
- **GraphQL Path**: Component → systemsSystemOf → name
```graphql
assetServerComponents {
  systemsSystemOf {
    name
  }
}
```

### `{{systemKey}}`
- **Label**: System Key
- **Source**: `AssetServerComponent.systemsSystemOf[0].key`
- **Type**: String
- **Example**: "SYS-HVAC-A"
- **Usage**: System identifier
```graphql
assetServerComponents {
  systemsSystemOf {
    key
  }
}
```

---

## 4️⃣ Brand & Model Variables

### `{{brandName}}`
- **Label**: Brand Name
- **Source**: Via BrandModel relationship
- **Type**: String
- **Example**: "Carrier", "Trane", "York"
- **Usage**: Manufacturer brand
- **GraphQL**: Requires traversing BrandModel node
```graphql
# Via classification or type relationship
# Implementation depends on schema setup
```

### `{{modelName}}`
- **Label**: Model Name
- **Source**: Via BrandModel relationship
- **Type**: String
- **Example**: "30RB-080", "XL1200"
- **Usage**: Model number/name
- **Note**: Essential for replacement parts

---

## 5️⃣ Warranty Information Variables

### `{{warrantyStartDate}}`
- **Label**: Warranty Start Date
- **Source**: `AssetServerComponent.warrantyStartDate`
- **Type**: String (Date)
- **Example**: "2024-01-15"
- **Usage**: When warranty begins
- **Format**: ISO date string (YYYY-MM-DD)
```graphql
assetServerComponents {
  warrantyStartDate
}
```

### `{{warrantyDurationLabor}}`
- **Label**: Warranty Duration (Labor)
- **Source**: `AssetServerComponent.warrantyDurationLabor`
- **Type**: Float/Number
- **Example**: "12" (months)
- **Usage**: Labor warranty period
- **Unit**: Specified by classifiedByDurationUnits
```graphql
assetServerComponents {
  warrantyDurationLabor
  classifiedByDurationUnits {
    name  # e.g., "Months", "Years"
  }
}
```

### `{{warrantyDurationParts}}`
- **Label**: Warranty Duration (Parts)
- **Source**: `AssetServerComponent.warrantyDurationParts`
- **Type**: Float/Number
- **Example**: "24" (months)
- **Usage**: Parts warranty period
```graphql
assetServerComponents {
  warrantyDurationParts
}
```

### `{{warrantyGuarantorLabor}}`
- **Label**: Warranty Guarantor (Labor)
- **Source**: `AssetServerComponent.warrantyGuarantorLaborByContacts[0].name`
- **Type**: String
- **Example**: "ABC Installation Services"
- **Usage**: Company guaranteeing labor warranty
- **GraphQL Path**: Component → warrantyGuarantorLaborByContacts → name
```graphql
assetServerComponents {
  warrantyGuarantorLaborByContacts {
    name
    contactEmail
    phone
  }
}
```

### `{{warrantyGuarantorParts}}`
- **Label**: Warranty Guarantor (Parts)
- **Source**: `AssetServerComponent.warrantyGuarantorPartsByContacts[0].name`
- **Type**: String
- **Example**: "XYZ Manufacturer Inc."
- **Usage**: Company guaranteeing parts warranty
```graphql
assetServerComponents {
  warrantyGuarantorPartsByContacts {
    name
    contactEmail
    phone
  }
}
```

---

## 6️⃣ Dates & Timestamps Variables

### `{{installationDate}}`
- **Label**: Installation Date
- **Source**: `AssetServerComponent.installationDate`
- **Type**: String (Date)
- **Example**: "2024-01-15"
- **Usage**: When component was installed
- **Format**: ISO date string
```graphql
assetServerComponents {
  installationDate
}
```

### `{{createdAt}}`
- **Label**: Created At
- **Source**: `AssetServerComponent.createdAt`
- **Type**: DateTime
- **Example**: "2024-01-15T10:30:00Z"
- **Usage**: When record was created in system
- **Format**: ISO 8601 timestamp
```graphql
assetServerComponents {
  createdAt
}
```

---

## 7️⃣ Status & Classification Variables

### `{{status}}`
- **Label**: Status
- **Source**: Derived from isActive, isDeleted fields
- **Type**: String
- **Example**: "Active", "Inactive", "Under Maintenance"
- **Usage**: Current operational status
```graphql
assetServerComponents {
  isActive
  isDeleted
}
```

### `{{tags}}`
- **Label**: Tags
- **Source**: `AssetServerComponent.tag[]`
- **Type**: Array of Strings
- **Example**: "Critical, Outdoor, Monitored"
- **Usage**: Classification tags
- **Format**: Comma-separated list
```graphql
assetServerComponents {
  tag
}
```

---

## 8️⃣ Creator Information Variables

### `{{createdByName}}`
- **Label**: Created By
- **Source**: `AssetServerComponent.createdByContacts[0].name`
- **Type**: String
- **Example**: "John Doe"
- **Usage**: Who created the component record
- **GraphQL Path**: Component → createdByContacts → name
```graphql
assetServerComponents {
  createdByContacts {
    name
    contactEmail
  }
}
```

### `{{createdByEmail}}`
- **Label**: Creator Email
- **Source**: `AssetServerComponent.createdByContacts[0].contactEmail`
- **Type**: String
- **Example**: "john.doe@example.com"
- **Usage**: Contact email of creator
```graphql
assetServerComponents {
  createdByContacts {
    contactEmail
  }
}
```

---

## 9️⃣ Media & Codes Variables

### `{{componentImage}}`
- **Label**: Component Photo
- **Source**: `AssetServerComponent.images[0].url`
- **Type**: Image URL
- **Example**: "https://minio.example.com/components/hvac-unit.jpg"
- **Usage**: Photo of the component
- **GraphQL Path**: Component → images → url
```graphql
assetServerComponents {
  images {
    url
    name
  }
}
```

### `{{facilityLogo}}`
- **Label**: Facility Logo
- **Source**: Organization/facility logo (external)
- **Type**: Image URL
- **Example**: "/assets/logos/company-logo.png"
- **Usage**: Organization branding
- **Note**: Typically static, not from component data

### `{{qr}}`
- **Label**: QR Code
- **Source**: Generated from component data
- **Type**: QR Code Image
- **Content**: Can encode any variable (default: serialNo)
- **Usage**: Quick mobile scanning
- **Size**: Recommended 100×100px minimum
- **Generation**: Client-side using QRCode library

### `{{barcode}}`
- **Label**: Barcode
- **Source**: Generated from component data
- **Type**: Barcode Image (CODE128)
- **Content**: Can encode any variable (default: barCode or serialNo)
- **Usage**: Scanner-based identification
- **Size**: Recommended 150×70px
- **Generation**: Client-side using JsBarcode

---

## 🔍 Advanced Variable Usage

### Conditional Display
Some variables may be empty. Handle gracefully:
```javascript
// In template design
if (component.warrantyStartDate) {
  display("Warranty: " + component.warrantyStartDate);
}
```

### Formatting Examples

#### Date Formatting
```javascript
// ISO to readable
"2024-01-15" → "January 15, 2024"

// Or short format
"2024-01-15" → "01/15/2024"
```

#### Duration with Units
```javascript
// Combine duration with unit
{{warrantyDurationLabor}} + " months"
"12 months"
```

#### Tag Lists
```javascript
// Array to string
tags.join(", ")
["Critical", "Outdoor"] → "Critical, Outdoor"
```

### Relationship Traversal

#### Getting First Location
```graphql
assetServerComponents {
  locatedInFacilityStructures(options: { limit: 1 }) {
    name
    code
  }
}
```

#### Getting Primary System
```graphql
assetServerComponents {
  systemsSystemOf(options: { limit: 1 }) {
    name
    key
  }
}
```

---

## 📊 Variable Data Types

| Type | Variables | Notes |
|------|-----------|-------|
| **String** | name, serialNo, barCode, description, etc. | Most common |
| **Date** | installationDate, warrantyStartDate | ISO format |
| **DateTime** | createdAt, updatedAt | Full timestamp |
| **Number** | warrantyDurationLabor, warrantyDurationParts | Float |
| **Array** | tag | Convert to comma-separated |
| **Image URL** | componentImage, facilityLogo | HTTP/HTTPS URLs |
| **Generated** | qr, barcode | Client-side generation |

---

## 🎯 Common Sticker Layouts

### Minimal Equipment Tag
```
{{name}}
S/N: {{serialNo}}
{{barcode}}
```

### Standard Equipment Tag
```
{{name}}
S/N: {{serialNo}}
Asset: {{assetIdentifier}}
Location: {{locationName}}
{{barcode}}
```

### Detailed Service Tag
```
{{name}}
Serial: {{serialNo}}
Model: {{brandName}} {{modelName}}
Location: {{locationName}}
Floor: {{floor}}
System: {{systemName}}
Installed: {{installationDate}}
Warranty: {{warrantyStartDate}}
{{barcode}}
```

### Compact Barcode Label
```
{{serialNo}}
{{barcode}}
```

### QR-Focused Tag
```
{{name}}
{{qr}}
S/N: {{serialNo}}
```

---

## ⚠️ Important Notes

### Data Availability
- Not all components will have all fields populated
- Handle missing data gracefully in templates
- Use default values or hide empty fields

### GraphQL Performance
- Fetch only needed fields
- Use pagination for large lists
- Consider caching for frequently accessed data

### Variable Naming
- Variables are case-sensitive
- Use exact names as defined
- Double-braces required: `{{variableName}}`

### Custom Variables
To add custom variables:
1. Update `constants/variables.ts`
2. Define GraphQL query fields
3. Update documentation
4. Test with sample data

---

## 📚 Related Documentation

- **README.md**: Full system documentation
- **QUICK_START.md**: Getting started guide
- **PROJECT_SUMMARY.md**: Technical architecture
- **asset.general.graphql**: Complete GraphQL schema

---

**Last Updated**: November 2024  
**Schema Version**: Asset General v1.0  
**Total Variables**: 35+  
**Variable Categories**: 9
