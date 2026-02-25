// ID Card Builder Variable Definitions
// Single source of truth for all variable types and their properties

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

// Translation function type
type TranslationFunction = (key: string) => string;

// Base variable definitions with translation keys
const VARIABLE_DEFINITIONS_BASE: Record<string, {
  labelKey: string;
  placeholderKey: string;
  type: 'text' | 'image' | 'qr' | 'barcode';
  defaultValue: string;
  descriptionKey: string;
  icon: string;
}> = {
  name: { 
    labelKey: 'Employee Name', 
    placeholderKey: 'Full name in English', 
    type: 'text', 
    defaultValue: 'John Doe',
    descriptionKey: 'Full name (First + Last)',
    icon: 'pi-user'
  },
  title: { 
    labelKey: 'Job Title', 
    placeholderKey: 'Job title in English', 
    type: 'text', 
    defaultValue: 'Software Engineer',
    descriptionKey: 'Job title',
    icon: 'pi-briefcase'
  },
  company: { 
    labelKey: 'Company Name', 
    placeholderKey: 'Company name', 
    type: 'text', 
    defaultValue: 'Acme Corporation',
    descriptionKey: 'Company or organization name',
    icon: 'pi-building'
  },
  pid: { 
    labelKey: 'Employee ID', 
    placeholderKey: 'Employee identification number', 
    type: 'text', 
    defaultValue: 'EMP001',
    descriptionKey: 'Personal identification number',
    icon: 'pi-id-card'
  },
  profil: { 
    labelKey: 'Profile Photo', 
    placeholderKey: 'Profile image URL', 
    type: 'image', 
    defaultValue: '/api/placeholder/100/100',
    descriptionKey: 'Employee profile picture',
    icon: 'pi-image'
  },
  companyLogo: { 
    labelKey: 'Company Logo', 
    placeholderKey: 'Company logo image URL', 
    type: 'image', 
    defaultValue: '/api/placeholder/120/40',
    descriptionKey: 'Company logo image',
    icon: 'pi-building'
  },
  qr: { 
    labelKey: 'QR Code', 
    placeholderKey: 'Generated QR code', 
    type: 'qr', 
    defaultValue: '',
    descriptionKey: 'Generated QR code for employee ID',
    icon: 'pi-qrcode'
  },
  barcode: { 
    labelKey: 'Barcode', 
    placeholderKey: 'Generated barcode', 
    type: 'barcode', 
    defaultValue: '',
    descriptionKey: 'Generated barcode for employee ID',
    icon: 'pi-bars'
  }
};

// Get translated variable definitions
const getVariableDefinitions = (t?: TranslationFunction): Record<string, VariableDefinition> => {
  const translate = (key: string) => t ? t(key) : key;
  
  return Object.entries(VARIABLE_DEFINITIONS_BASE).reduce((acc, [key, def]) => {
    acc[key] = {
      label: translate(def.labelKey),
      placeholder: translate(def.placeholderKey),
      type: def.type,
      defaultValue: def.defaultValue,
      description: translate(def.descriptionKey),
      icon: def.icon
    };
    return acc;
  }, {} as Record<string, VariableDefinition>);
};

// Export default definitions (without translation) for backward compatibility
export const VARIABLE_DEFINITIONS: Record<string, VariableDefinition> = getVariableDefinitions();

// Helper functions for working with variables
export const getTextVariables = (t?: TranslationFunction): Variable[] => {
  const definitions = getVariableDefinitions(t);
  return Object.entries(definitions)
    .filter(([key, def]) => def.type === 'text')
    .map(([key, def]) => ({ key, ...def }));
};

export const getImageVariables = (t?: TranslationFunction): Variable[] => {
  const definitions = getVariableDefinitions(t);
  return Object.entries(definitions)
    .filter(([key, def]) => def.type === 'image' || def.type === 'qr' || def.type === 'barcode')
    .map(([key, def]) => ({ key, ...def }));
};

export const getAllVariables = (t?: TranslationFunction): Variable[] => {
  const definitions = getVariableDefinitions(t);
  return Object.entries(definitions)
    .map(([key, def]) => ({ key, ...def }));
};

export const getVariableDefinition = (key: string, t?: TranslationFunction): VariableDefinition | undefined => {
  const definitions = getVariableDefinitions(t);
  return definitions[key];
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
export const extractVariablesFromElements = (elements: Element[], t?: TranslationFunction): Variable[] => {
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

  const definitions = getVariableDefinitions(t);
  return Array.from(variables)
    .filter(isValidVariable)
    .map(variable => ({
      key: variable,
      ...definitions[variable]
    }));
};