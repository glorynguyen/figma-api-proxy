#!/usr/bin/env node

import { Command } from 'commander';
import { startServer } from '../src/server.js';
import logger from '../src/utils/logger.js';
import * as dotenv from 'dotenv';

/**
 * Figma Proxy CLI (ESM)
 * Commander-based entry point
 */

// Load .env
dotenv.config();

const program = new Command();

program
  .name('figma-api-proxy')
  .description('A secure production-ready bridge for the Figma REST API')
  .version('1.2.0')
  .option('-p, --port <number>', 'Port to run the proxy on', '3000')
  .action((options) => {
    const port = parseInt(options.port, 10);
    
    if (isNaN(port)) {
      logger.error('Invalid port number.');
      process.exit(1);
    }

    // Fail-fast: check if a token is available via ENV
    // Requests can also provide a token via X-Figma-Token header
    const envToken = process.env.FIGMA_ACCESS_TOKEN;
    if (!envToken) {
      logger.warn('FIGMA_ACCESS_TOKEN not found in environment.');
      logger.info('Ensure requests include the "X-Figma-Token" header, or provide a default token in .env');
    }

    try {
      const server = startServer(port);

      const shutdown = () => {
        logger.info('Shutting down server...');
        server.close(() => {
          logger.success('Server closed.');
          process.exit(0);
        });
      };

      process.on('SIGTERM', shutdown);
      process.on('SIGINT', shutdown);
    } catch (error) {
      logger.error(`Critical Failure: ${error instanceof Error ? error.message : String(error)}`);
      process.exit(1);
    }
  });

program.parse(process.argv);
