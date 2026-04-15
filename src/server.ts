import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { z } from 'zod';
import { getNode, getImage } from './controller.js';
import logger from './utils/logger.js';

/**
 * Express 5 Server Setup
 * Includes global error handling and ESM compatibility
 */

export const startServer = (port: number) => {
  const app = express();
  
  app.use(cors());
  app.use(express.json());

  // Health endpoint with timestamp
  app.get('/health', (_req, res) => {
    res.json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });

  // Endpoints moved to GET
  app.get('/node', getNode);
  app.get('/image', getImage);

  // Global Error Handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // Log detailed error internally
    const errorMessage = err instanceof Error ? err.stack : JSON.stringify(err);
    logger.error(`[INTERNAL_ERROR] ${errorMessage}`);

    // Handle Zod validation errors
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        error: err.errors[0].message, 
        code: 400 
      });
    }

    // Return sanitized error to client
    res.status(500).json({ 
      error: 'An internal server error occurred', 
      code: 500 
    });
  });

  return app.listen(port, () => {
    logger.success(`Figma Proxy running at http://localhost:${port}`);
  });
};
