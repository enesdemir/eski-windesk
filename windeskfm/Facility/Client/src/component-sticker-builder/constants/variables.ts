// Component Sticker Builder Variable Definitions
// Single source of truth for all variable types and their properties for asset components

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
  // Basic Component Information
  name: { 
    label: 'Component Name', 
    placeholder: 'Component name', 
    type: 'text', 
    defaultValue: 'HVAC Unit A',
    description: 'Name of the component',
    icon: 'pi-tag'
  },
  assetIdentifier: { 
    label: 'Asset Identifier', 
    placeholder: 'Asset ID', 
    type: 'text', 
    defaultValue: 'ASSET-001',
    description: 'Unique asset identifier',
    icon: 'pi-hashtag'
  },
  key: { 
    label: 'Component Key', 
    placeholder: 'Component key', 
    type: 'text', 
    defaultValue: 'COMP-001',
    description: 'System key for the component',
    icon: 'pi-key'
  },
  serialNo: { 
    label: 'Serial Number', 
    placeholder: 'Serial number', 
    type: 'text', 
    defaultValue: 'SN-12345678',
    description: 'Manufacturer serial number',
    icon: 'pi-id-card'
  },
  barCode: { 
    label: 'Bar Code', 
    placeholder: 'Bar code', 
    type: 'text', 
    defaultValue: 'BC-987654321',
    description: 'Bar code identifier',
    icon: 'pi-bars'
  },
  tagNumber: { 
    label: 'Tag Number', 
    placeholder: 'Tag number', 
    type: 'text', 
    defaultValue: 'TAG-001',
    description: 'Asset tag number',
    icon: 'pi-tag'
  },
  description: { 
    label: 'Description', 
    placeholder: 'Component description', 
    type: 'text', 
    defaultValue: 'Rooftop air conditioning unit',
    description: 'Detailed description of the component',
    icon: 'pi-align-left'
  },
  className: { 
    label: 'Class Name', 
    placeholder: 'Component class', 
    type: 'text', 
    defaultValue: 'HVAC Equipment',
    description: 'Classification name of the component',
    icon: 'pi-th-large'
  },
  type: { 
    label: 'Type', 
    placeholder: 'Component type', 
    type: 'text', 
    defaultValue: 'Cooling Unit',
    description: 'Type of component',
    icon: 'pi-sitemap'
  },

  // Dates
  installationDate: { 
    label: 'Installation Date', 
    placeholder: 'Installation date', 
    type: 'text', 
    defaultValue: '2024-01-15',
    description: 'Date when component was installed',
    icon: 'pi-calendar'
  },
  warrantyStartDate: { 
    label: 'Warranty Start Date', 
    placeholder: 'Warranty start', 
    type: 'text', 
    defaultValue: '2024-01-15',
    description: 'Warranty start date',
    icon: 'pi-calendar-plus'
  },
  createdAt: { 
    label: 'Created At', 
    placeholder: 'Creation date', 
    type: 'text', 
    defaultValue: '2024-01-15',
    description: 'Date when component was registered in system',
    icon: 'pi-clock'
  },

  // Warranty Information
  warrantyDurationLabor: { 
    label: 'Warranty Duration (Labor)', 
    placeholder: 'Labor warranty duration', 
    type: 'text', 
    defaultValue: '12 months',
    description: 'Warranty duration for labor',
    icon: 'pi-user'
  },
  warrantyDurationParts: { 
    label: 'Warranty Duration (Parts)', 
    placeholder: 'Parts warranty duration', 
    type: 'text', 
    defaultValue: '24 months',
    description: 'Warranty duration for parts',
    icon: 'pi-cog'
  },
  warrantyGuarantorLabor: { 
    label: 'Warranty Guarantor (Labor)', 
    placeholder: 'Labor guarantor', 
    type: 'text', 
    defaultValue: 'ABC Installation Services',
    description: 'Company/contact guaranteeing labor warranty',
    icon: 'pi-building'
  },
  warrantyGuarantorParts: { 
    label: 'Warranty Guarantor (Parts)', 
    placeholder: 'Parts guarantor', 
    type: 'text', 
    defaultValue: 'XYZ Manufacturer Inc.',
    description: 'Company/contact guaranteeing parts warranty',
    icon: 'pi-building'
  },

  // Location Information
  locationName: { 
    label: 'Location Name', 
    placeholder: 'Location name', 
    type: 'text', 
    defaultValue: 'Rooftop - Building A',
    description: 'Name of the facility structure where component is located',
    icon: 'pi-map-marker'
  },
  locationCode: { 
    label: 'Location Code', 
    placeholder: 'Location code', 
    type: 'text', 
    defaultValue: 'LOC-RT-A',
    description: 'Code of the facility structure where component is located',
    icon: 'pi-hashtag'
  },
  floor: { 
    label: 'Floor', 
    placeholder: 'Floor location', 
    type: 'text', 
    defaultValue: 'Roof',
    description: 'Floor where component is located',
    icon: 'pi-sort-numeric-up'
  },
  building: { 
    label: 'Building', 
    placeholder: 'Building name', 
    type: 'text', 
    defaultValue: 'Main Building',
    description: 'Building where component is located',
    icon: 'pi-building'
  },

  // System Information
  systemName: { 
    label: 'System Name', 
    placeholder: 'System name', 
    type: 'text', 
    defaultValue: 'HVAC System - Zone A',
    description: 'Name of the system this component belongs to',
    icon: 'pi-sitemap'
  },
  systemKey: { 
    label: 'System Key', 
    placeholder: 'System key', 
    type: 'text', 
    defaultValue: 'SYS-HVAC-A',
    description: 'Key of the system this component belongs to',
    icon: 'pi-key'
  },

  // Brand and Model
  brandName: { 
    label: 'Brand Name', 
    placeholder: 'Brand', 
    type: 'text', 
    defaultValue: 'Carrier',
    description: 'Manufacturer brand name',
    icon: 'pi-star'
  },
  modelName: { 
    label: 'Model Name', 
    placeholder: 'Model', 
    type: 'text', 
    defaultValue: '30RB-080',
    description: 'Model name or number',
    icon: 'pi-box'
  },

  // Status and Tags
  status: { 
    label: 'Status', 
    placeholder: 'Component status', 
    type: 'text', 
    defaultValue: 'Active',
    description: 'Current status of the component',
    icon: 'pi-info-circle'
  },
  tags: { 
    label: 'Tags', 
    placeholder: 'Component tags', 
    type: 'text', 
    defaultValue: 'Critical, Outdoor, Monitored',
    description: 'Tags or labels for the component',
    icon: 'pi-tags'
  },

  // Created By Information
  createdByName: { 
    label: 'Created By', 
    placeholder: 'Creator name', 
    type: 'text', 
    defaultValue: 'John Doe',
    description: 'Name of the contact who created this component record',
    icon: 'pi-user'
  },
  createdByEmail: { 
    label: 'Creator Email', 
    placeholder: 'Creator email', 
    type: 'text', 
    defaultValue: 'john.doe@example.com',
    description: 'Email of the contact who created this component record',
    icon: 'pi-envelope'
  },

  // Additional Properties
  parentId: { 
    label: 'Parent ID', 
    placeholder: 'Parent component ID', 
    type: 'text', 
    defaultValue: 'PARENT-001',
    description: 'ID of parent component if this is a sub-component',
    icon: 'pi-share-alt'
  },
  trId: { 
    label: 'TR ID', 
    placeholder: 'TR identifier', 
    type: 'text', 
    defaultValue: 'TR-12345',
    description: 'Transaction or tracking ID',
    icon: 'pi-hashtag'
  },

  // Images and Codes
  componentImage: { 
    label: 'Component Photo', 
    placeholder: 'Component image URL', 
    type: 'image', 
    defaultValue: '/api/placeholder/150/100',
    description: 'Photo of the component',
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
    description: 'Generated QR code for component identification',
    icon: 'pi-qrcode'
  },
  barcode: { 
    label: 'Barcode', 
    placeholder: 'Generated barcode', 
    type: 'barcode', 
    defaultValue: '',
    description: 'Generated barcode for component identification',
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
