import { HttpException } from "@nestjs/common";
import neo4j from "neo4j-driver";
import { Neo4jConfig } from "./interfaces/neo4j-config.interface";

export const createDriver = async (config: Neo4jConfig) => {
  const driver = neo4j.driver(
    `${config.scheme}://${config.host}:${config.port}`,
    neo4j.auth.basic(config.username, config.password),{
        encrypted: 'ENCRYPTION_OFF',
        maxConnectionPoolSize: 200,
        connectionTimeout: 15000,
        maxTransactionRetryTime: 30000,

        // CRITICAL FIX:
        maxConnectionLifetime: 4 * 60 * 1000,  // 4 minutes (must be < LB idle timeout)
        connectionAcquisitionTimeout: 20000,
      }
  );

  await driver.verifyConnectivity();
  return driver;
};
    
     // unless you use TLS
