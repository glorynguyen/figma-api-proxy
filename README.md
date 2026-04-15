# figma-api-proxy

A production-ready ESM TypeScript CLI tool to proxy Figma API requests securely.

## Features

- **Express 5**: Uses the latest Express for native async error handling.
- **Zod Validation**: Strict schema validation for incoming requests.
- **Graceful Shutdown**: Properly handles termination signals.
- **Fetch Timeouts**: Built-in 10-second timeout for Figma API requests.
- **Type Safety**: Comprehensive TypeScript support.

## Installation

```bash
npm install -g figma-api-proxy
```

## Usage

```bash
figma-api-proxy --port 3000
```

## Environment Variables

- `FIGMA_ACCESS_TOKEN`: Your Figma Personal Access Token (can also be provided via the `X-Figma-Token` header).
