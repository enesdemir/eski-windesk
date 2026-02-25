# QR Code & Barcode Variable Source - Quick Reference

## 🎯 Quick Start

### Add QR Code
1. Click **"QR Code"** button in toolbar
2. QR code appears on canvas
3. Select it to customize

### Change QR Source
1. Select QR code element
2. Find **"Veri Kaynağı"** in sidebar
3. Choose variable from dropdown
4. QR regenerates automatically

### Add Barcode
1. Click **"Barcode"** button in toolbar
2. Barcode appears on canvas
3. Select it to customize

### Change Barcode Source
1. Select barcode element
2. Find **"Veri Kaynağı"** in sidebar
3. Choose variable from dropdown
4. Barcode regenerates automatically

---

## 📋 Available Source Variables

| Variable | Label | Best For | Example |
|----------|-------|----------|---------|
| `spaceCode` | Space Code | ✅ Unique ID (Default) | "CONF-A-101" |
| `spaceName` | Space Name | Readable names | "Conference Room A" |
| `spaceType` | Space Type | Categories | "Conference Room" |
| `floor` | Floor | Location tracking | "1st Floor" |
| `building` | Building | Building tracking | "Main Building" |
| `capacity` | Capacity | Capacity info | "12 persons" |
| `area` | Area | Size info | "45 m²" |
| `department` | Department | Dept. tracking | "IT Department" |

---

## ⚙️ Quick Settings

### QR Code Settings
```
┌─────────────────────┐
│ Veri Kaynağı        │  Choose source variable
│ QR Boyutu           │  64-512px (default: 128)
│ Margin              │  0-20 (default: 4)
└─────────────────────┘
```

### Barcode Settings
```
┌─────────────────────┐
│ Veri Kaynağı        │  Choose source variable
│ Bar Genişliği       │  0.5-5 (default: 1)
│ Bar Yüksekliği      │  20-150px (default: 50)
│ Font Boyutu         │  6-20pt (default: 10)
│ Margin              │  0-20 (default: 4)
└─────────────────────┘
```

---

## 💡 Common Use Cases

### Use Case 1: Standard Space ID
**Need**: Quick space identification  
**Solution**: Use QR code with `spaceCode`  
**Steps**:
1. Add QR code
2. Keep default source (`spaceCode`)
3. Done! QR encodes unique space ID

### Use Case 2: Human-Readable Labels
**Need**: Easy-to-read room names  
**Solution**: Use QR code with `spaceName`  
**Steps**:
1. Add QR code
2. Change source to `spaceName`
3. QR now encodes room name

### Use Case 3: Floor Navigation
**Need**: Navigate by floor  
**Solution**: Use barcode with `floor`  
**Steps**:
1. Add barcode
2. Change source to `floor`
3. Barcode shows floor number

### Use Case 4: Department Tracking
**Need**: Track by department  
**Solution**: Use QR code with `department`  
**Steps**:
1. Add QR code
2. Change source to `department`
3. QR links to department

---

## 🔧 Troubleshooting

### QR Won't Scan
- ⬆️ Increase QR size
- ⬆️ Increase margin
- ✂️ Shorten data if possible

### Barcode Won't Read
- ⬆️ Increase bar width
- ⬆️ Increase bar height
- ✏️ Use simpler data (avoid symbols)

### Wrong Data in Code
- 🔍 Check selected source variable
- ✅ Verify data in Download Viewer
- 🔄 Use regenerate button

### Changes Not Showing
- 👆 Make sure element is selected
- 🔄 Try reselecting element
- 💾 Save and reload

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Click` | Select element |
| `Delete` | Delete element |
| `↑↓←→` | Move element (1px) |
| `Shift + ↑↓←→` | Move element (10px) |
| `+` | Increase size |
| `-` | Decrease size |

---

## 📊 Size Recommendations

### Small Stickers (50×30mm)
- QR Size: 64-80px
- Barcode: width=1, height=40px

### Medium Stickers (100×50mm)
- QR Size: 100-128px
- Barcode: width=1.5, height=50px

### Large Signs (300×150mm)
- QR Size: 256-512px
- Barcode: width=2, height=80px

---

## 🎨 Design Tips

### QR Codes
✅ Keep background white  
✅ Use high contrast  
✅ Leave margin space  
✅ Test before printing  

### Barcodes
✅ Horizontal orientation best  
✅ Simple data works better  
✅ Clear text below barcode  
✅ Adequate height for scanning  

---

## 📥 Workflow

```
Design → Select → Customize → Preview → Export

1. 🎨 Design
   Add QR/Barcode to canvas

2. 👆 Select
   Click to select element

3. ⚙️ Customize
   Choose source in sidebar

4. 👁️ Preview
   Check in Download Viewer

5. 📄 Export
   Download as PDF
```

---

## 🆘 Need Help?

1. **Full Guide**: Read `QR_BARCODE_VARIABLE_GUIDE.md`
2. **Implementation**: See `VARIABLE_SOURCE_SUMMARY.md`
3. **General**: Check `README.md`

---

**Quick Tip**: Start with default settings and adjust only if needed!

---

**Last Updated**: 2025-01-06  
**Version**: 1.0
