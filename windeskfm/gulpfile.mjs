import gulp from 'gulp';
import inquirer from 'inquirer';
import axios from 'axios';
import fs from 'fs';

// Prompt user for environment and service selection
gulp.task('select-env-and-service', async function (done) {
  const ENVIRONMENTS = {
    "ifm": ["Client", "Facility", "Asset", "Users", "WorkOrder", "NotificationService", "Announcement", "Minio", "wintegration","Employee"],
    "ifm_test_db": ["Client", "Facility", "Asset", "Users", "WorkOrder", "NotificationService", "Announcement", "Minio", "wintegration","Employee"],
    "ifm_client_dev": ["Client"],
    "joint": ["Client", "Facility", "Asset", "Users", "WorkOrder", "NotificationService", "Announcement", "Minio", "wintegration"]
  };

  const envSelection = await inquirer.prompt([{
    type: 'list',
    name: 'environment',
    message: 'Select an environment:',
    choices: Object.keys(ENVIRONMENTS)
  }]);

  const serviceSelection = await inquirer.prompt([{
    type: 'list',
    name: 'serviceChoice',
    message: `Do you want to update all services or a specific one in ${envSelection.environment}?`,
    choices: ["All", "Specific"]
  }]);

  let servicesToUpdate = [];

  if (serviceSelection.serviceChoice === "All") {
    servicesToUpdate = ENVIRONMENTS[envSelection.environment];
  } else {
    const specificServiceSelection = await inquirer.prompt([{
      type: 'list',
      name: 'service',
      message: `Select a service in ${envSelection.environment}:`,
      choices: ENVIRONMENTS[envSelection.environment]
    }]);
    servicesToUpdate.push(specificServiceSelection.service);
  }

  // Save selections for later use
  process.env.ENVIRONMENT = envSelection.environment;
  process.env.SERVICES = JSON.stringify(servicesToUpdate);
  done();
});

// Define the Vault update task
gulp.task('update', async function (done) {
  const { ENVIRONMENT, VAULT_TOKEN, VAULT_ADDR } = process.env;
  const SERVICES = JSON.parse(process.env.SERVICES);

  if (!VAULT_TOKEN || !VAULT_ADDR) {
    console.error("VAULT_TOKEN or VAULT_ADDR is not set. Please set these environment variables.");
    process.exit(1);
  }

  for (const SERVICE of SERVICES) {
    const secretPath = `secret/data/${ENVIRONMENT}_${SERVICE.toLowerCase()}`;
    const envFile = SERVICE === "Client" ? "./Facility/Client/.env" : `./${SERVICE}/Server/.env`;

    try {
      // Retrieve secrets from Vault
      const response = await axios.get(`${VAULT_ADDR}/v1/${secretPath}`, {
        headers: { 'X-Vault-Token': VAULT_TOKEN }
      });

      const secretData = response.data.data.data;

      // Check if the .env file exists
      if (fs.existsSync(envFile)) {
        // Backup the existing .env file
        fs.copyFileSync(envFile, `${envFile}.bak`);
      } else {
        // If the .env file does not exist, create it
        console.log(`.env file does not exist for ${SERVICE}, creating a new one.`);
        fs.writeFileSync(envFile, '', 'utf8');
      }

      // Write secrets to the .env file
      const envContent = Object.entries(secretData)
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');

      fs.writeFileSync(envFile, envContent);

      console.log(`.env file for ${SERVICE} updated successfully.`);
    } catch (error) {
      console.error(`Failed to retrieve secrets from Vault for ${SERVICE}. Vault may be down or the secret path may be incorrect.`);
      process.exit(1);
    }
  }

  done();
});

// Define the write task
gulp.task('write', gulp.series('select-env-and-service', async function (done) {
  const { ENVIRONMENT, VAULT_TOKEN, VAULT_ADDR } = process.env;
  const SERVICES = JSON.parse(process.env.SERVICES);

  if (!VAULT_TOKEN || !VAULT_ADDR) {
    console.error("VAULT_TOKEN or VAULT_ADDR is not set. Please set these environment variables.");
    process.exit(1);
  }

  for (const SERVICE of SERVICES) {
    const secretPath = `secret/data/${ENVIRONMENT}_${SERVICE.toLowerCase()}`;
    const envFile = SERVICE === "Client" ? "./Facility/Client/.env" : `./${SERVICE}/Server/.env`;

    const envData = fs.readFileSync(envFile, 'utf-8')
      .split('\n')
      .filter(line => line.includes('='))
      .reduce((acc, line) => {
        const [key, value] = line.split('=').map(part => part.trim());
        if (key && value) acc[key] = value;
        return acc;
      }, {});

    if (Object.keys(envData).length === 0) {
      console.error(`No valid data found in .env file for ${SERVICE}. Exiting.`);
      process.exit(1);
    }

    try {
      await axios.post(`${VAULT_ADDR}/v1/${secretPath}`, { data: envData }, {
        headers: { 'X-Vault-Token': VAULT_TOKEN }
      });

      console.log(`Vault updated successfully for ${SERVICE}.`);
    } catch (error) {
      console.error(`Failed to write data to Vault for ${SERVICE}. Exiting.`);
      process.exit(1);
    }
  }

  done();
}));

// Default task
gulp.task('default', gulp.series('select-env-and-service', 'update'));
