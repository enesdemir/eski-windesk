#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Available microservices with their Neo4j import paths
const MICROSERVICES = {
  'Asset': { 
    path: 'Asset/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'Users': { 
    path: 'Users/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'Employee': { 
    path: 'Employee/Server',
    neo4jImport: 'sgnm-neo4j/dist'
  },
  'Facility': { 
    path: 'Facility/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'WorkOrder': { 
    path: 'WorkOrder/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'Announcement': { 
    path: 'Announcement/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'wintegration': { 
    path: 'wintegration/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'NotificationService': { 
    path: 'NotificationService/Server',
    neo4jImport: '@signumtte/sgnm-neo4j/dist'
  },
  'SiteManagement': { 
    path: 'SiteManagement/Server',
    neo4jImport: 'sgnm-neo4j/dist'
  }
};

// Create readline interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Helper function to get user input
function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

// Migration template function
function getTemplate(neo4jImport) {
  return `import { Injectable } from '@nestjs/common';
import { Neo4jService } from '${neo4jImport}';
import { IMigration } from '../interfaces/migration.interface';
import { Migration } from '../decorators/migration.decorator';
import { OgmService } from '../../ogm/ogm.service';

@Injectable()
@Migration({
  id: '{{ID}}',
  name: '{{NAME}}',
  description: '{{DESCRIPTION}}',
  timestamp: '{{TIMESTAMP}}'
})
export class {{CLASS_NAME}} implements IMigration {
  constructor(
    private readonly neo4jService: Neo4jService,
    protected readonly ogmService: OgmService,
  ) {}

  async up(): Promise<void> {
    // example
    // const model = this.ogmService.OGM.model(Neo4jLabelEnum.EXAMPLE) as ExampleModel;

    // await model.create({
    //   input: [{
    //     name: "EXAMPLE",
    //   }]
    // })
  }

  async down(): Promise<void> {
    // example
    // const rollbackQuery = \`
    //   MATCH (n:Example)
    //   DELETE n
    // \`;
    
    // await this.neo4jService.write(rollbackQuery);
  }
}`;
}

// Helper functions
function toPascalCase(str) {
  return str
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function getNextMigrationId(microservicePath) {
  const migrationsDir = path.join(__dirname, microservicePath, 'src', 'migrations', 'files');
  
  if (!fs.existsSync(migrationsDir)) {
    return '001';
  }
  
  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.match(/^\d{3}-.*\.migration\.ts$/))
    .map(file => parseInt(file.substring(0, 3)))
    .sort((a, b) => a - b);
  
  const nextId = files.length > 0 ? Math.max(...files) + 1 : 1;
  return nextId.toString().padStart(3, '0');
}

function updateIndexFile(microservicePath, migrationId, className, fileName) {
  const indexPath = path.join(__dirname, microservicePath, 'src', 'migrations', 'files', 'index.ts');
  
  if (!fs.existsSync(indexPath)) {
    // Create index file if it doesn't exist
    const initialContent = `// This file will export all migration classes
// Migrations will be automatically added here when generated

import { ${className} } from './${fileName}';

export { ${className} } from './${fileName}';

export const ALL_MIGRATIONS = [
  ${className}
];
`;
    fs.writeFileSync(indexPath, initialContent);
    return;
  }
  
  let content = fs.readFileSync(indexPath, 'utf-8');
  
  // Add import
  const importLine = `import { ${className} } from './${fileName}';`;
  const exportLine = `export { ${className} } from './${fileName}';`;
  
  // Find where to insert the import
  const importMatch = content.match(/^import.*from.*$/gm);
  if (importMatch) {
    const lastImport = importMatch[importMatch.length - 1];
    content = content.replace(lastImport, lastImport + '\n' + importLine);
  } else {
    // Add at the beginning after comments
    const commentsEnd = content.indexOf('\n\n');
    if (commentsEnd !== -1) {
      content = content.slice(0, commentsEnd + 2) + importLine + '\n' + content.slice(commentsEnd + 2);
    }
  }
  
  // Add export
  const exportMatch = content.match(/^export.*from.*$/gm);
  if (exportMatch) {
    const lastExport = exportMatch[exportMatch.length - 1];
    content = content.replace(lastExport, lastExport + '\n' + exportLine);
  }
  
  // Add to ALL_MIGRATIONS array
  const arrayMatch = content.match(/export const ALL_MIGRATIONS = \[([\s\S]*?)\]/);
  if (arrayMatch) {
    const arrayContent = arrayMatch[1].trim();
    if (arrayContent) {
      content = content.replace(
        arrayMatch[0],
        `export const ALL_MIGRATIONS = [\n  ${arrayContent},\n  ${className}\n]`
      );
    } else {
      content = content.replace(
        arrayMatch[0],
        `export const ALL_MIGRATIONS = [\n  ${className}\n]`
      );
    }
  }
  
  fs.writeFileSync(indexPath, content);
}

// Main generation logic
async function generateMigration() {
  try {
    console.log('🚀 Universal Migration Generator');
    console.log('===============================\n');
    
    // Show available microservices
    console.log('📋 Available Microservices:');
    const microserviceNames = Object.keys(MICROSERVICES);
    microserviceNames.forEach((name, index) => {
      console.log(`${index + 1}. ${name}`);
    });
    console.log();
    
    // Get microservice selection
    const microserviceAnswer = await question('🔍 Select microservice (number or name): ');
    let selectedMicroservice;
    
    if (!isNaN(microserviceAnswer)) {
      const index = parseInt(microserviceAnswer) - 1;
      if (index >= 0 && index < microserviceNames.length) {
        selectedMicroservice = microserviceNames[index];
      }
    } else {
      const found = microserviceNames.find(name => 
        name.toLowerCase() === microserviceAnswer.toLowerCase()
      );
      if (found) {
        selectedMicroservice = found;
      }
    }
    
    if (!selectedMicroservice) {
      console.error('❌ Invalid microservice selection');
      rl.close();
      process.exit(1);
    }
    
    console.log(`✅ Selected: ${selectedMicroservice}\n`);
    
    // Get migration name
    const migrationName = await question('📝 Migration name: ');
    if (!migrationName || migrationName.trim() === '') {
      console.error('❌ Migration name is required');
      rl.close();
      process.exit(1);
    }
    
    rl.close();
    
    // Generate migration
    const microserviceConfig = MICROSERVICES[selectedMicroservice];
    const template = getTemplate(microserviceConfig.neo4jImport);
    
    // Generate migration details
    const migrationId = getNextMigrationId(microserviceConfig.path);
    const className = toPascalCase(migrationName) + 'Migration';
    const fileName = `${migrationId}-${migrationName.toLowerCase().replace(/\s+/g, '-')}.migration.ts`;
    const description = migrationName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    // Create migrations directory if it doesn't exist
    const migrationsDir = path.join(__dirname, microserviceConfig.path, 'src', 'migrations', 'files');
    if (!fs.existsSync(migrationsDir)) {
      fs.mkdirSync(migrationsDir, { recursive: true });
    }
    
    // Generate file content
    let content = template;
    content = content.replace(/\{\{ID\}\}/g, migrationId);
    content = content.replace(/\{\{NAME\}\}/g, migrationName.replace(/-/g, ' '));
    content = content.replace(/\{\{DESCRIPTION\}\}/g, description);
    content = content.replace(/\{\{TIMESTAMP\}\}/g, new Date().toISOString());
    content = content.replace(/\{\{CLASS_NAME\}\}/g, className);
    
    // Write migration file
    const filePath = path.join(migrationsDir, fileName);
    fs.writeFileSync(filePath, content);
    
    // Update index file
    updateIndexFile(microserviceConfig.path, migrationId, className, fileName.replace('.ts', ''));
    
    console.log('✅ Migration generated successfully!');
    console.log(`🏢 Microservice: ${selectedMicroservice}`);
    console.log(`📁 File: ${filePath}`);
    console.log(`🏷️  Class: ${className}`);
    console.log(`🆔 ID: ${migrationId}`);
    console.log('');
    console.log('📋 Next steps:');
    console.log(`1. Edit the migration file to implement your changes`);
    console.log(`2. Navigate to ${microserviceConfig.path} directory`);
    console.log(`3. Start your application with: npm start`);
    console.log(`4. The migration will run automatically on startup`);
    
  } catch (error) {
    console.error('❌ Error generating migration:', error.message);
    rl.close();
    process.exit(1);
  }
}

// Run the generator
generateMigration(); 