import { Request, Response, NextFunction } from 'express';
import { querySchema } from './schema.js';
import { FigmaNodeResponse, FigmaImageResponse } from './types/figma.js';
import logger from './utils/logger.js';

/**
 * Controller with URLSearchParams for building Figma API URLs
 * Sanitized error handling is outsourced to a global middleware
 */

const FIGMA_API_BASE = 'https://api.figma.com/v1';

const getFigmaToken = (req: Request): string | undefined => {
  // Priority: Header > Env
  // Security note: Using process.env.FIGMA_ACCESS_TOKEN as a fallback is convenient for local dev,
  // but ensure that in production, the X-Figma-Token header is mandatory to prevent unauthorized 
  // usage of your server's master key.
  return (req.get('X-Figma-Token') as string) || process.env.FIGMA_ACCESS_TOKEN;
};

export const getNode = async (req: Request, res: Response) => {
  const { fileKey, nodeId } = querySchema.parse(req.query);
  const token = getFigmaToken(req);

  if (!token) {
    return res.status(401).json({ error: 'Figma Access Token is missing', code: 401 });
  }

  const params = new URLSearchParams({ ids: nodeId });
  const url = `${FIGMA_API_BASE}/files/${fileKey}/nodes?${params.toString()}`;

  logger.proxy(`GET ${url}`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    const response = await fetch(url, {
      headers: { 'X-Figma-Token': token },
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      logger.error(`Figma API returned ${response.status}: ${JSON.stringify(errorData)}`);
      return res.status(response.status).json({ error: 'Figma API failure', code: response.status });
    }

    const data = (await response.json()) as FigmaNodeResponse;
    const nodeData = data.nodes[nodeId];

    if (!nodeData) {
      logger.error(`Node ${nodeId} not found in response keys: ${Object.keys(data.nodes)}`);
      return res.status(404).json({ error: 'Node not found', code: 404 });
    }

    res.json(nodeData);
  } finally {
    clearTimeout(timeout);
  }
};

export const getImage = async (req: Request, res: Response) => {
  const { fileKey, nodeId } = querySchema.parse(req.query);
  const token = getFigmaToken(req);

  if (!token) {
    return res.status(401).json({ error: 'Figma Access Token is missing', code: 401 });
  }

  const params = new URLSearchParams({ ids: nodeId, format: 'png' });
  const url = `${FIGMA_API_BASE}/images/${fileKey}?${params.toString()}`;

  logger.proxy(`GET ${url}`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    const response = await fetch(url, {
      headers: { 'X-Figma-Token': token },
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      logger.error(`Figma API returned ${response.status}: ${JSON.stringify(errorData)}`);
      return res.status(response.status).json({ error: 'Figma Image API failure', code: response.status });
    }

    const data = (await response.json()) as FigmaImageResponse;
    const imageUrl = data.images[nodeId];

    if (!imageUrl) {
      logger.error(`Node ${nodeId} not found in image response: ${Object.keys(data.images)}`);
      return res.status(404).json({ error: 'Figma failed to render an image', code: 404 });
    }

    res.json({ imageUrl });
  } finally {
    clearTimeout(timeout);
  }
};
