import pc from 'picocolors';

/**
 * Professional CLI Logger
 * Uses picocolors for stylized output
 */

const logger = {
  info: (msg: string) => console.log(pc.blue(`[INFO] ${msg}`)),
  success: (msg: string) => console.log(pc.green(`[SUCCESS] ${msg}`)),
  warn: (msg: string) => console.log(pc.yellow(`[WARN] ${msg}`)),
  error: (msg: string) => console.error(pc.red(`[ERROR] ${msg}`)),
  proxy: (msg: string) => console.log(pc.cyan(`[PROXY] ${msg}`)),
};

export default logger;
