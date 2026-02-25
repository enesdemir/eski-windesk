# Quick Start Guide - Component Sticker Builder

Get started creating component stickers in 5 minutes!

## 🎯 Goal

Create a professional equipment tag for an HVAC component with serial number, barcode, and warranty information.

## 📋 Prerequisites

- Access to the Component Sticker Builder module
- Basic familiarity with the IFM system
- Component data available in the system

## 🚀 Step-by-Step Guide

### Step 1: Open the Editor

Navigate to: **Component Sticker Builder → Editor**

You'll see:
- Canvas area (center) - where you design
- Toolbar (top) - for adding elements
- Sidebar (right) - for properties
- Controls (bottom) - for actions

### Step 2: Set Your Page Size

1. Click the **Page Size dropdown** in the toolbar
2. Select **"Equipment Plate (100 × 70)"** for a standard component tag
3. Or choose **"Custom"** to set your own dimensions

**Tip**: Most equipment tags use 70×50mm or 100×70mm sizes.

### Step 3: Add Component Name

1. In the toolbar, click **"Variables" tab**
2. Find **"Component Name"** in the text variables list
3. **Drag** `{{name}}` onto the canvas
4. Position it at the top of your sticker

**Customize** (in the sidebar):
- Font Size: 14pt
- Font Weight: Bold
- Color: Black
- Alignment: Center

### Step 4: Add Serial Number

1. Drag `{{serialNo}}` from the variables panel
2. Position it below the component name
3. **Customize**:
   - Font Size: 12pt
   - Font Weight: Normal
   - Add a label: Type "S/N: " before {{serialNo}}

### Step 5: Add Barcode

1. Click the **"Image Variables"** section
2. Drag **"Barcode"** onto the canvas
3. Position it in the lower section
4. **Adjust properties** (sidebar):
   - Width: 1 (bar thickness)
   - Height: 40mm
   - Margin: 4
   - Source: barCode (or serialNo)

**Result**: A scannable barcode for quick identification!

### Step 6: Add Location Info

1. Drag `{{locationName}}` onto the canvas
2. Position below barcode or on the side
3. Set font size: 10pt

**Optional**: Add `{{floor}}` and `{{building}}` for more detail.

### Step 7: Add Warranty Information

1. Drag `{{warrantyStartDate}}` onto canvas
2. Add a text element (click **"Add Text"** button)
3. Type "Warranty:" as a label
4. Position next to the date
5. Optionally add `{{warrantyDurationParts}}`

### Step 8: Preview Your Design

1. Elements are now on the canvas
2. Click and drag to reposition
3. Use keyboard shortcuts:
   - Arrow keys: move 1px
   - Shift+Arrow: move 10px
   - +/-: resize text/images

**Tip**: Turn on **Guidelines** (bottom toolbar) to align elements precisely.

### Step 9: Save as Template

1. Click **"Save Template"** button (bottom toolbar)
2. Enter a name: "Standard Equipment Tag - HVAC"
3. Click **"Save Template"**
4. ✅ Template saved! You can reuse it anytime.

### Step 10: Download PDF

1. Click **"Download PDF"** button
2. Fill in component data:
   - Name: "Rooftop AC Unit"
   - Serial No: "SN-2024-001"
   - Bar Code: "HVAC-RT-001"
   - Location: "Rooftop - Building A"
3. Click **"Generate PDF"**
4. PDF downloads automatically!

## 🎨 Your First Sticker Layout

Here's what you've created:

```
┌─────────────────────────────────┐
│                                 │
│     HVAC ROOFTOP AC UNIT       │  ← {{name}} (14pt, bold)
│                                 │
│     S/N: SN-2024-001           │  ← "S/N: " + {{serialNo}}
│                                 │
│     |||||||||||||||||||||||     │  ← {{barcode}}
│     HVAC-RT-001                 │
│                                 │
│     Rooftop - Building A        │  ← {{locationName}}
│                                 │
│     Warranty: 2024-01-15        │  ← "Warranty: " + {{warrantyStartDate}}
│                                 │
└─────────────────────────────────┘
      100mm × 70mm Equipment Tag
```

## 🖨️ Batch Printing (Next Step)

Once you have a template, you can print multiple component stickers:

1. Go to **Component Sticker Builder → Batch Print**
2. **Select Components**: Choose components from the list
   - Filter by location, system, or type
3. **Select Template**: Choose your saved template
4. **Generate**: Creates one PDF with all stickers
5. **Print**: Send to printer or save for later

**Example**: Print tags for all HVAC components on Floor 3.

## 📱 Common Use Cases

### Use Case 1: Equipment Tags
**What**: Standard identification tags for machinery
**Size**: 100×70mm or 70×50mm
**Include**: name, serialNo, barcode, locationName, warrantyStartDate

### Use Case 2: Small Asset Labels
**What**: Compact labels for small components
**Size**: 50×30mm
**Include**: assetIdentifier, barcode (compact)

### Use Case 3: Service Panels
**What**: Larger labels for control panels
**Size**: 200×150mm
**Include**: name, systemName, serialNo, installationDate, warrantyInfo, safety warnings

### Use Case 4: QR Code Tags
**What**: QR-code focused labels for mobile scanning
**Size**: 60×60mm
**Include**: Large QR code, minimal text (name, serialNo)

## ⌨️ Essential Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Delete` | Delete selected element |
| `Ctrl+C` | Copy element |
| `Ctrl+V` | Paste element |
| `Ctrl+D` | Duplicate element |
| `Arrow keys` | Move element (1px) |
| `Shift+Arrow` | Move element (10px) |
| `+` | Increase size/font |
| `-` | Decrease size/font |

## 💡 Pro Tips

1. **Start with a Template**: Use predefined sizes for consistency
2. **Keep It Simple**: Don't overcrowd your sticker
3. **High Contrast**: Use dark text on light background (or vice versa)
4. **Test Print**: Always test print one sticker before batch printing
5. **Use Guidelines**: Enable guidelines for perfect alignment
6. **Save Often**: Save templates as you work
7. **Barcode Placement**: Put barcodes where they're easy to scan
8. **Font Size**: Use at least 10pt for readability

## 🎯 Next Steps

Now that you've created your first component sticker:

1. **Explore Variables**: Try other component variables
2. **Create More Templates**: Make templates for different equipment types
3. **Batch Print**: Generate stickers for multiple components
4. **Customize Styling**: Experiment with fonts, colors, borders
5. **Add Images**: Include your facility logo or component photos

## 📚 Learn More

- **Full Documentation**: See `README.md` for complete reference
- **Variable Guide**: Check `VARIABLE_SOURCE_SUMMARY.md` for all available fields
- **Project Summary**: Read `PROJECT_SUMMARY.md` for technical details

## 🆘 Need Help?

**Common Issues:**

**Q: Barcode looks blurry**
A: Increase barcode height to at least 40mm, ensure print quality is set to high

**Q: Element won't move**
A: Click on element first to select it, then use arrow keys or drag

**Q: Can't see my template**
A: Check Template Management page, ensure save was successful

**Q: PDF doesn't include all data**
A: Verify component has all required fields filled in the database

**Q: Text is cut off**
A: Increase text container width in sidebar properties

---

🎉 **Congratulations!** You've created your first component sticker. Happy labeling!

**Time to Complete**: ~5 minutes  
**Difficulty**: Beginner  
**Next**: Try batch printing or advanced styling
