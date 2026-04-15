/**
 * Figma API Response Interfaces
 * Strictly typed based on Figma REST API specs
 */

export interface FigmaNode {
  id: string;
  name: string;
  type: string;
  visible?: boolean;
  children?: FigmaNode[];
  [key: string]: any;
}

export interface FigmaNodeResponse {
  nodes: {
    [id: string]: {
      document: FigmaNode;
      components: Record<string, any>;
      styles: Record<string, any>;
      schemaVersion: number;
    } | null;
  };
}

export interface FigmaImageResponse {
  images: {
    [id: string]: string | null;
  };
  err: string | null;
}
