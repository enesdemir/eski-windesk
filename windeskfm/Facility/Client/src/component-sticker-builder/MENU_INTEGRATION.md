# Component Sticker Builder - Menu and Route Integration

## ✅ Integration Complete

The Component Sticker Builder has been successfully integrated into the IFM application menu and routing system.

---

## Changes Made

### 1. Routes (`src/routes.tsx`)

**Added Lazy-Loaded Components:**
```typescript
// Lazy loaded components - Component Sticker Builder
const ComponentStickerEditor = withLazyLoad(() => import("./component-sticker-builder/pages/Editor"));
// TODO: Uncomment when BatchPrintStickers and TemplateManagement are implemented
// const ComponentBatchPrintStickers = withLazyLoad(() => import("./component-sticker-builder/pages/BatchPrintStickers"));
// const ComponentTemplateManagement = withLazyLoad(() => import("./component-sticker-builder/pages/TemplateManagement"));
```

**Added Route Path:**
```typescript
{
  path: "component-sticker-builder",
  element: checkRole(<ComponentStickerEditor />, RoleAccessMap["component-sticker-builder"]),
},
// TODO: Uncomment when pages are implemented
// {
//   path: "component-batch-print-stickers",
//   element: checkRole(<ComponentBatchPrintStickers />, RoleAccessMap["component-sticker-builder"]),
// },
// {
//   path: "component-template-management",
//   element: checkRole(<ComponentTemplateManagement />, RoleAccessMap["component-sticker-builder"]),
// },
```

### 2. Role Configuration (`src/roleConfig.ts`)

**Added Role Access:**
```typescript
"component-sticker-builder": [
  MenuRole.SystemAdmin, 
  MenuRole.AssetManager, 
  MenuRole.ApplicationAdmin, 
  MenuRole.WorkspaceManager
],
```

**Access Level:**
- System Administrator ✓
- Asset Manager ✓
- Application Administrator ✓
- Workspace Manager ✓

### 3. Menu (`src/menu.tsx`)

**Added Menu Section under Asset Management:**
```typescript
[
  {
    label: "Component Sticker Management",
    roles: RoleAccessMap["component-sticker-builder"],
    items: [
      {
        label: "Component Sticker Builder",
        to: "/component-sticker-builder",
        component: "ComponentStickerEditor",
        roles: RoleAccessMap["component-sticker-builder"],
      },
      // TODO: Uncomment when implemented
      // {
      //   label: "Template Management",
      //   to: "/component-template-management",
      //   component: "ComponentTemplateManagement",
      //   roles: RoleAccessMap["component-sticker-builder"],
      // },
      // {
      //   label: "Batch Print Stickers",
      //   to: "/component-batch-print-stickers",
      //   component: "ComponentBatchPrintStickers",
      //   roles: RoleAccessMap["component-sticker-builder"],
      // },
    ],
  },
],
```

**Menu Location:**
- **Section**: Asset Management (Main Menu)
- **Position**: Between "Assets" and "Definitions"
- **Label**: "Component Sticker Management"

---

## Access & Navigation

### URL Path
```
/component-sticker-builder
```

### Menu Navigation
```
Asset Management → Component Sticker Management → Component Sticker Builder
```

### Who Can Access?
- System Administrators
- Asset Managers
- Application Administrators
- Workspace Managers

---

## Current Status

### ✅ Active Routes
1. **Component Sticker Builder** (`/component-sticker-builder`)
   - Status: ✅ ACTIVE
   - Component: Editor.jsx
   - Function: Create and design component stickers

### ⏳ Pending Implementation
2. **Template Management** (`/component-template-management`)
   - Status: ⏳ COMMENTED OUT
   - Component: TemplateManagement.tsx (not yet created)
   - Function: Manage saved templates

3. **Batch Print Stickers** (`/component-batch-print-stickers`)
   - Status: ⏳ COMMENTED OUT
   - Component: BatchPrintStickers.tsx (exists but needs GraphQL)
   - Function: Print multiple component stickers

---

## Next Steps

### To Enable Batch Printing & Template Management:

1. **Create Missing GraphQL Queries/Mutations**
   - Component sticker template queries
   - Component data queries
   - Template management mutations

2. **Verify Pages Work**
   - Test BatchPrintStickers.tsx with GraphQL
   - Create TemplateManagement.tsx page

3. **Uncomment Routes in `routes.tsx`**
   ```typescript
   const ComponentBatchPrintStickers = withLazyLoad(() => import("./component-sticker-builder/pages/BatchPrintStickers"));
   const ComponentTemplateManagement = withLazyLoad(() => import("./component-sticker-builder/pages/TemplateManagement"));
   ```

4. **Uncomment Route Paths in `routes.tsx`**
   ```typescript
   {
     path: "component-batch-print-stickers",
     element: checkRole(<ComponentBatchPrintStickers />, RoleAccessMap["component-sticker-builder"]),
   },
   {
     path: "component-template-management",
     element: checkRole(<ComponentTemplateManagement />, RoleAccessMap["component-sticker-builder"]),
   },
   ```

5. **Uncomment Menu Items in `menu.tsx`**
   ```typescript
   {
     label: "Template Management",
     to: "/component-template-management",
     component: "ComponentTemplateManagement",
     roles: RoleAccessMap["component-sticker-builder"],
   },
   {
     label: "Batch Print Stickers",
     to: "/component-batch-print-stickers",
     component: "ComponentBatchPrintStickers",
     roles: RoleAccessMap["component-sticker-builder"],
   },
   ```

---

## Comparison with Space Sticker Builder

| Feature | Space Sticker Builder | Component Sticker Builder |
|---------|----------------------|---------------------------|
| **Menu Location** | Space Management | Asset Management |
| **Route** | `/space-sticker-builder` | `/component-sticker-builder` |
| **Roles** | SpaceManager | AssetManager |
| **Menu Label** | "Sticker Management" | "Component Sticker Management" |
| **Active Pages** | All 3 pages active | Only Editor active |

---

## Testing

### How to Test

1. **Login** with a user that has one of these roles:
   - System Admin
   - Asset Manager
   - Application Admin
   - Workspace Manager

2. **Navigate** to:
   ```
   Asset Management → Component Sticker Management → Component Sticker Builder
   ```

3. **Or directly access**:
   ```
   http://localhost:3000/component-sticker-builder
   ```

4. **Verify**:
   - Page loads correctly
   - Editor interface appears
   - Can add elements
   - Can design stickers
   - No console errors

### Expected Behavior

✅ **Should Work:**
- Access the Component Sticker Builder editor
- Design component stickers
- Add text and image elements
- Insert component variables
- Download PDF (with manual data entry)

⚠️ **Not Yet Working:**
- Template saving (requires GraphQL mutation)
- Batch printing (page exists but commented out)
- Template management (page not created)
- Loading component data from database

---

## Files Modified

1. ✅ `/home/hadi/IFM/Facility/Client/src/routes.tsx`
   - Added lazy-loaded component imports
   - Added route paths with role checks

2. ✅ `/home/hadi/IFM/Facility/Client/src/roleConfig.ts`
   - Added "component-sticker-builder" role mappings

3. ✅ `/home/hadi/IFM/Facility/Client/src/menu.tsx`
   - Added "Component Sticker Management" menu section
   - Added menu items under Asset Management

---

## Notes

- The Component Sticker Builder follows the same pattern as Space Sticker Builder
- Role-based access control is enforced
- Menu items are conditional based on user roles
- TODO comments mark areas that need future implementation
- No breaking changes - existing functionality preserved

---

## Support

If you encounter issues:
1. Check user has proper role assignments
2. Verify route paths are correct
3. Check browser console for errors
4. Review GraphQL schema requirements
5. Confirm all files are in correct locations

---

**Integration Date**: November 6, 2024  
**Status**: ✅ Editor Active, ⏳ Additional Pages Pending  
**Tested**: No  
**Ready for**: User Acceptance Testing (UAT) - Editor Only
