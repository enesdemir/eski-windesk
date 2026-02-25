# Visual Guide: Space Sticker Builder

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     Space Sticker Builder                        │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Editor     │  │  Templates   │  │ Integration  │         │
│  │    Page      │  │   Library    │  │   Points     │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                  │                  │                  │
│         └──────────────────┴──────────────────┘                 │
│                            │                                     │
│         ┌──────────────────┴──────────────────┐                │
│         │                                       │                │
│    ┌────▼─────┐                         ┌──────▼──────┐        │
│    │ Canvas   │                         │  Download   │        │
│    │ Component│◄────────────────────────┤   Viewer    │        │
│    └────┬─────┘                         └──────┬──────┘        │
│         │                                       │                │
│    ┌────▼─────┐  ┌──────────┐           ┌─────▼──────┐        │
│    │ Toolbar  │  │ Sidebar  │           │  Controls  │        │
│    └──────────┘  └──────────┘           └────────────┘        │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                      Constants Layer                      │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │  │
│  │  │  Variables  │  │ Paper Sizes │  │    Utils    │     │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘     │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Flow

```
User Interaction Flow:
─────────────────────

1. Design Phase
   ┌──────────┐
   │  Editor  │
   └────┬─────┘
        │ Add Elements
        ▼
   ┌─────────────┐
   │   Canvas    │◄──── Drag & Drop
   └─────────────┘
        │ Select Element
        ▼
   ┌─────────────┐
   │   Sidebar   │◄──── Edit Properties
   └─────────────┘

2. Save Phase
   ┌──────────┐
   │   Save   │
   └────┬─────┘
        │
        ├──► localStorage (Current)
        │
        └──► GraphQL API (Pending)

3. Export Phase
   ┌──────────────┐
   │ Download     │
   │ Viewer       │
   └──────┬───────┘
          │ Input Space Data
          ▼
   ┌──────────────┐
   │  Generate    │
   │  PDF         │
   └──────┬───────┘
          │
          ▼
   ┌──────────────┐
   │  Download    │
   └──────────────┘
```

## Variable System Visualization

```
┌─────────────────────────────────────────────────────────────┐
│                      Variable Types                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  TEXT VARIABLES (8)          IMAGE VARIABLES (2)            │
│  ├─ spaceName               ├─ spaceImage                  │
│  ├─ spaceCode               └─ facilityLogo                │
│  ├─ spaceType                                               │
│  ├─ floor                   CODE VARIABLES (2)              │
│  ├─ building                ├─ qr                           │
│  ├─ capacity                └─ barcode                      │
│  ├─ area                                                    │
│  └─ department                                              │
│                                                              │
│  Total: 12 variables                                        │
└─────────────────────────────────────────────────────────────┘
```

## Sticker Size Categories

```
Small Stickers              Medium Stickers
┌────────────┐             ┌───────────────────┐
│  50 × 30   │             │     70 × 50       │
│            │             │                   │
└────────────┘             └───────────────────┘

Large Stickers              Door Plates
┌──────────────────────┐   ┌───────────────────────────────────┐
│     100 × 70         │   │         200 × 100                 │
│                      │   │                                   │
└──────────────────────┘   └───────────────────────────────────┘

Wall Signs
┌─────────────────────────────────────────────────────────────┐
│                      300 × 150                               │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Square                      Custom Size
┌──────────────┐           ┌─────────────────┐
│   100×100    │           │   Any W × H     │
│              │           │                 │
└──────────────┘           └─────────────────┘
```

## Example Sticker Layouts

### Layout 1: Door Plate with QR
```
┌────────────────────────────────────────┐
│  Conference Room A          ┌────────┐ │
│                             │   QR   │ │
│  CONF-A-101                 │  Code  │ │
│  Capacity: 12 persons       └────────┘ │
└────────────────────────────────────────┘
     200 mm × 100 mm
```

### Layout 2: Simple Label
```
┌─────────────────────┐
│  ROOM-101          │
│  ▐▌▐ ▌▐▌▌▐▌▌▐▌    │
│  (Barcode)         │
└─────────────────────┘
    150 mm × 70 mm
```

### Layout 3: Wall Sign
```
┌──────────────────────────────────────────────┐
│  [Company Logo]                              │
│                                              │
│  MARKETING DEPARTMENT                        │
│                                              │
│  3rd Floor - West Wing                       │
└──────────────────────────────────────────────┘
              300 mm × 150 mm
```

### Layout 4: Asset Tag
```
┌──────────────┐
│ ASSET-12345  │
│              │
│ ████████████ │
│ (Barcode)    │
│              │
│ [QR Code]    │
└──────────────┘
  100 mm × 100 mm
```

## Data Flow Diagram

```
Space Database                Space Sticker Builder
─────────────────            ─────────────────────

┌──────────────┐             ┌──────────────────┐
│    Space     │────────────►│  Variable Mapper │
│    Entity    │             └────────┬─────────┘
└──────────────┘                      │
      │                               │
      │ Properties:                   ▼
      │ - name                 ┌─────────────────┐
      │ - code                 │   Template      │
      │ - type                 │   + Data        │
      │ - floor                └────────┬────────┘
      │ - building                      │
      │ - capacity                      │
      │ - area                          ▼
      │ - department            ┌───────────────┐
      │ - images                │  PDF Engine   │
      │                         └───────┬───────┘
      │                                 │
      │                                 ▼
      │                         ┌───────────────┐
      │                         │  Sticker PDF  │
      │                         └───────────────┘
      │                                 │
      └─────────────────────────────────┘
           (Closed Loop System)
```

## Integration Points

```
┌─────────────────────────────────────────────────────────┐
│              Facility Management System                  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Space Module              Asset Module                 │
│  ┌──────────┐             ┌──────────┐                 │
│  │  Spaces  │────┐   ┌────│  Assets  │                 │
│  └──────────┘    │   │    └──────────┘                 │
│                  │   │                                   │
│                  ▼   ▼                                   │
│            ┌──────────────┐                             │
│            │   Sticker    │                             │
│            │   Builder    │                             │
│            └──────┬───────┘                             │
│                   │                                      │
│                   ▼                                      │
│            ┌──────────────┐                             │
│            │   Print      │                             │
│            │   Queue      │                             │
│            └──────────────┘                             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## File Organization

```
space-sticker-builder/
│
├── 📄 Documentation (5 files)
│   ├── README.md ..................... Main documentation
│   ├── MIGRATION_NOTES.md ............ Technical changes
│   ├── QUICK_START.md ................ Developer guide
│   ├── COMPARISON.md ................. Side-by-side comparison
│   └── PROJECT_SUMMARY.md ............ Project overview
│
├── 🎨 UI Components (6 files)
│   ├── Canvas.jsx .................... Design canvas
│   ├── Controls.jsx .................. Zoom/view controls
│   ├── DownloadViewer.jsx ............ PDF preview
│   ├── DraggableItem.jsx ............. Movable elements
│   ├── Sidebar.jsx ................... Properties panel
│   └── ToolBar.jsx ................... Design tools
│
├── ⚙️ Configuration (3 files)
│   ├── variables.ts .................. Variable definitions
│   ├── pdf.ts ........................ Paper sizes
│   └── index.ts ...................... Central exports
│
├── 🛠️ Utilities (1 file)
│   └── barcodeGenerator.js ........... Barcode generation
│
├── 📝 Pages (1 file)
│   └── Editor.jsx .................... Main editor page
│
├── 🔤 Fonts (system)
│   ├── base64/ ....................... Font files (base64)
│   ├── files/ ........................ Font files (original)
│   └── style/ ........................ Font CSS
│
└── 📚 Additional (2 files)
    ├── index.js ...................... Main export file
    └── examples.jsx .................. Usage examples
```

## Usage Patterns

```
Pattern 1: Direct Editor
────────────────────────
User → Editor → Design → Save → Done

Pattern 2: Template-Based
────────────────────────
User → Template Library → Select → Customize → Export

Pattern 3: Integrated Generation
────────────────────────
Space Page → Generate Sticker → Auto-fill Data → Download

Pattern 4: Bulk Generation
────────────────────────
Space List → Select Multiple → Generate All → Download ZIP
```

## State Management

```
┌─────────────────────────────────────┐
│        Editor State                  │
├─────────────────────────────────────┤
│                                      │
│  elements ............. Array        │
│  pageSize ............. Object       │
│  selectedElement ...... Object/null  │
│  zoom ................. Number       │
│  showGuidelines ....... Boolean      │
│  showGrid ............. Boolean      │
│  showDownloadViewer ... Boolean      │
│  showSaveDialog ....... Boolean      │
│  isSaving ............. Boolean      │
│                                      │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│     Download Viewer State            │
├─────────────────────────────────────┤
│                                      │
│  inputValues .......... Object       │
│  elementsData ......... Object       │
│  pdfSettings .......... Object       │
│  detectedVariables .... Array        │
│  isGenerating ......... Boolean      │
│                                      │
└─────────────────────────────────────┘
```

## Technology Stack

```
┌──────────────────────────────────────┐
│         Frontend Stack                │
├──────────────────────────────────────┤
│  React ............... UI Framework   │
│  PrimeReact .......... UI Components  │
│  jsPDF ............... PDF Generation │
│  QRCode .............. QR Generation  │
│  JsBarcode ........... Barcode Gen    │
│  React-Draggable ..... Drag & Drop    │
└──────────────────────────────────────┘

┌──────────────────────────────────────┐
│         Backend (Pending)             │
├──────────────────────────────────────┤
│  GraphQL ............. API Layer      │
│  Neo4j ............... Database       │
│  MinIO ............... File Storage   │
└──────────────────────────────────────┘
```

## Feature Matrix

```
Feature                    │ Status  │ Priority
──────────────────────────┼─────────┼──────────
Visual Designer           │   ✅    │  High
Variable System           │   ✅    │  High
PDF Export                │   ✅    │  High
Template Save (Local)     │   ✅    │  Medium
QR Code Generation        │   ✅    │  High
Barcode Generation        │   ✅    │  High
Keyboard Shortcuts        │   ✅    │  Medium
Grid & Guidelines         │   ✅    │  Medium
Background Images         │   ✅    │  Low
──────────────────────────┼─────────┼──────────
Template Save (DB)        │   ⏳    │  High
Template Library          │   ⏳    │  High
Space Integration         │   ⏳    │  High
Bulk Generation           │   ⏳    │  Medium
Multi-language            │   ⏳    │  Low
Print Queue               │   ⏳    │  Low
```

Legend: ✅ Complete | ⏳ Pending | ❌ Not Planned
