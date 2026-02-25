// Space Sticker Builder Variable Definitions
// Single source of truth for all variable types and their properties for spaces (rooms/assets)

export interface VariableDefinition {
  label: string;
  placeholder: string;
  type: 'text' | 'image' | 'qr' | 'barcode';
  defaultValue: string;
  description: string;
  icon: string;
}

export interface Variable extends VariableDefinition {
  key: string;
}

export interface Element {
  type: string;
  content?: string;
  name?: string;
  [key: string]: any;
}

export const VARIABLE_DEFINITIONS: Record<string, VariableDefinition> = {
  // Basic Space Information
  spaceName: { 
    label: 'Space Name', 
    placeholder: 'Room or space name', 
    type: 'text', 
    defaultValue: 'Conference Room A',
    description: 'Name of the space/room',
    icon: 'pi-home'
  },
  spaceCode: { 
    label: 'Space Code', 
    placeholder: 'Space identification code', 
    type: 'text', 
    defaultValue: 'CONF-A-101',
    description: 'Unique code for the space',
    icon: 'pi-hashtag'
  },
  spaceKey: { 
    label: 'Space Key', 
    placeholder: 'Space key identifier', 
    type: 'text', 
    defaultValue: 'SP-001',
    description: 'System key for the space',
    icon: 'pi-key'
  },
  architecturalCode: { 
    label: 'Architectural Code', 
    placeholder: 'Architectural code', 
    type: 'text', 
    defaultValue: 'ARC-101',
    description: 'Architectural identification code',
    icon: 'pi-hashtag'
  },
  architecturalName: { 
    label: 'Architectural Name', 
    placeholder: 'Architectural name', 
    type: 'text', 
    defaultValue: 'Meeting Room',
    description: 'Architectural name of the space',
    icon: 'pi-bookmark'
  },
  description: { 
    label: 'Description', 
    placeholder: 'Space description', 
    type: 'text', 
    defaultValue: 'Large conference room with AV equipment',
    description: 'Detailed description of the space',
    icon: 'pi-align-left'
  },
  
  // Areas and Dimensions
  grossArea: { 
    label: 'Gross Area', 
    placeholder: 'Gross area in m²', 
    type: 'text', 
    defaultValue: '50.5',
    description: 'Total gross area in square meters',
    icon: 'pi-clone'
  },
  netArea: { 
    label: 'Net Area', 
    placeholder: 'Net area in m²', 
    type: 'text', 
    defaultValue: '45.2',
    description: 'Net usable area in square meters',
    icon: 'pi-clone'
  },
  usableHeight: { 
    label: 'Usable Height', 
    placeholder: 'Height in meters', 
    type: 'text', 
    defaultValue: '2.8',
    description: 'Usable height in meters',
    icon: 'pi-arrows-v'
  },
  area: { 
    label: 'Area', 
    placeholder: 'Space area', 
    type: 'text', 
    defaultValue: '45 m²',
    description: 'Area in square meters (legacy)',
    icon: 'pi-clone'
  },
  
  // Location Hierarchy
  floor: { 
    label: 'Floor', 
    placeholder: 'Floor number or name', 
    type: 'text', 
    defaultValue: '1st Floor',
    description: 'Floor location',
    icon: 'pi-sort-numeric-up'
  },
  floorCode: { 
    label: 'Floor Code', 
    placeholder: 'Floor code', 
    type: 'text', 
    defaultValue: 'F1',
    description: 'Floor identification code',
    icon: 'pi-hashtag'
  },
  block: { 
    label: 'Block', 
    placeholder: 'Block name', 
    type: 'text', 
    defaultValue: 'Block A',
    description: 'Block or zone name',
    icon: 'pi-th-large'
  },
  blockCode: { 
    label: 'Block Code', 
    placeholder: 'Block code', 
    type: 'text', 
    defaultValue: 'BLK-A',
    description: 'Block identification code',
    icon: 'pi-hashtag'
  },
  building: { 
    label: 'Building', 
    placeholder: 'Building name', 
    type: 'text', 
    defaultValue: 'Main Building',
    description: 'Building name or identifier',
    icon: 'pi-building'
  },
  buildingCode: { 
    label: 'Building Code', 
    placeholder: 'Building code', 
    type: 'text', 
    defaultValue: 'BLDG-001',
    description: 'Building identification code',
    icon: 'pi-hashtag'
  },
  
  // Classification and Status
  spaceType: { 
    label: 'Space Type', 
    placeholder: 'Type of space', 
    type: 'text', 
    defaultValue: 'Conference Room',
    description: 'Category or type of space',
    icon: 'pi-tag'
  },
  usage: { 
    label: 'Usage', 
    placeholder: 'Space usage type', 
    type: 'text', 
    defaultValue: 'Meeting Space',
    description: 'Usage classification of the space',
    icon: 'pi-briefcase'
  },
  status: { 
    label: 'Status', 
    placeholder: 'Space status', 
    type: 'text', 
    defaultValue: 'Active',
    description: 'Current status of the space',
    icon: 'pi-info-circle'
  },
  
  // Additional Properties
  roomTag: { 
    label: 'Room Tags', 
    placeholder: 'Room tags', 
    type: 'text', 
    defaultValue: 'AV, WiFi, Projector',
    description: 'Tags or labels for the room',
    icon: 'pi-tags'
  },
  phoneNumbers: { 
    label: 'Phone Numbers', 
    placeholder: 'Contact numbers', 
    type: 'text', 
    defaultValue: '+1-555-0100',
    description: 'Contact phone numbers',
    icon: 'pi-phone'
  },
  capacity: { 
    label: 'Capacity', 
    placeholder: 'Space capacity', 
    type: 'text', 
    defaultValue: '12 persons',
    description: 'Maximum capacity of the space',
    icon: 'pi-users'
  },
  department: { 
    label: 'Department', 
    placeholder: 'Assigned department', 
    type: 'text', 
    defaultValue: 'IT Department',
    description: 'Department managing this space',
    icon: 'pi-sitemap'
  },
  
  // Images and Codes
  spaceImage: { 
    label: 'Space Photo', 
    placeholder: 'Space image URL', 
    type: 'image', 
    defaultValue: '/api/placeholder/150/100',
    description: 'Photo of the space',
    icon: 'pi-image'
  },
  facilityLogo: { 
    label: 'Facility Logo', 
    placeholder: 'Facility logo image URL', 
    type: 'image', 
    defaultValue: '/api/placeholder/120/40',
    description: 'Facility logo image',
    icon: 'pi-building'
  },
  qr: { 
    label: 'QR Code', 
    placeholder: 'Generated QR code', 
    type: 'qr', 
    defaultValue: '',
    description: 'Generated QR code for space identification',
    icon: 'pi-qrcode'
  },
  barcode: { 
    label: 'Barcode', 
    placeholder: 'Generated barcode', 
    type: 'barcode', 
    defaultValue: '',
    description: 'Generated barcode for space identification',
    icon: 'pi-bars'
  }
};

// Helper functions for working with variables
export const getTextVariables = (): Variable[] => {
  return Object.entries(VARIABLE_DEFINITIONS)
    .filter(([key, def]) => def.type === 'text')
    .map(([key, def]) => ({ key, ...def }));
};

export const getImageVariables = (): Variable[] => {
  return Object.entries(VARIABLE_DEFINITIONS)
    .filter(([key, def]) => def.type === 'image' || def.type === 'qr' || def.type === 'barcode')
    .map(([key, def]) => ({ key, ...def }));
};

export const getAllVariables = (): Variable[] => {
  return Object.entries(VARIABLE_DEFINITIONS)
    .map(([key, def]) => ({ key, ...def }));
};

export const getVariableDefinition = (key: string): VariableDefinition | undefined => {
  return VARIABLE_DEFINITIONS[key];
};

export const isValidVariable = (key: string): boolean => {
  return key in VARIABLE_DEFINITIONS;
};

// Extract variables from text content
export const extractVariablesFromText = (text: string): string[] => {
  if (!text) return [];
  const matches = text.match(/\{\{(\w+)\}\}/g);
  if (!matches) return [];
  
  return matches
    .map(match => match.replace(/\{\{|\}\}/g, ''))
    .filter(isValidVariable);
};

// Extract variables from elements array
export const extractVariablesFromElements = (elements: Element[]): Variable[] => {
  const variables = new Set<string>();
  
  elements.forEach(element => {
    if (element.type === 'text' && element.content) {
      const textVars = extractVariablesFromText(element.content);
      textVars.forEach(variable => variables.add(variable));
    } else if (element.type === 'image' && element.name) {
      const imageVars = extractVariablesFromText(element.name);
      imageVars.forEach(variable => variables.add(variable));
    }
  });

  return Array.from(variables)
    .filter(isValidVariable)
    .map(variable => ({
      key: variable,
      ...VARIABLE_DEFINITIONS[variable]
    }));
};