
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { ApiError } = require('./errors');
const { createServices } = require('./services');

const MESSAGES = {
  VALIDATION_ERROR: 'Request validation failed.',
  NOT_FOUND: 'Route not found.',
  INTERNAL_ERROR: 'An unexpected server error occurred.',
};

function createServer(repository, logger = console) {
  return http.createServer(createHandler(repository, logger));
}

function createHandler(repository, logger = console) {
  const services = createServices(repository);
  const publicDir = path.join(__dirname, '..', 'public');

  const staticFiles = {
    '/': { file: 'index.html', type: 'text/html; charset=utf-8' },
    '/style.css': { file: 'style.css', type: 'text/css; charset=utf-8' },
    '/app.js': { file: 'app.js', type: 'text/javascript; charset=utf-8' },
    '/products.json': { file: 'products.json', type: 'application/json; charset=utf-8' },
  };

  return async (request, response) => {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');

    const send = (status, body) => {
      response.writeHead(status);
      response.end(JSON.stringify(body));
    };

    try {
      const url = new URL(request.url, 'http://localhost');
      const staticFile = staticFiles[url.pathname];

      if (request.method === 'GET' && staticFile) {
        const content = await fs.readFile(path.join(publicDir, staticFile.file));
        response.writeHead(200, { 'Content-Type': staticFile.type });
        response.end(content);
        return;
      }

      // GET: бүх бараа
      if (request.method === 'GET' && url.pathname === '/api/products') {
        return send(200, {
          data: await services.listProducts(),
        });
      }

      // POST: шинэ бараа нэмэх
      if (request.method === 'POST' && url.pathname === '/api/products') {
        return send(201, {
          data: await services.createProduct(await readJson(request)),
        });
      }

      // GET: ID-аар нэг бараа авах
      const productMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/);

      if (request.method === 'GET' && productMatch) {
        return send(200, {
          data: await services.getProduct(productMatch[1]),
        });
      }

      // PUT: барааны мэдээлэл засах
      if (request.method === 'PUT' && productMatch) {
        return send(200, {
          data: await services.updateProduct(
            productMatch[1],
            await readJson(request),
          ),
        });
      }

      // PATCH: барааг идэвхгүй болгох
      const deactivateMatch = url.pathname.match(
        /^\/api\/products\/([^/]+)\/deactivate$/,
      );

      if (request.method === 'PATCH' && deactivateMatch) {
        return send(200, {
          data: await services.deactivateProduct(deactivateMatch[1]),
        });
      }

      // GET: агуулахын үлдэгдэл
      const balancesMatch = url.pathname.match(
        /^\/api\/warehouses\/([^/]+)\/balances$/,
      );

      if (request.method === 'GET' && balancesMatch) {
        return send(200, {
          data: await services.listBalances(balancesMatch[1]),
        });
      }

      // POST: баримт үүсгэх
      if (request.method === 'POST' && url.pathname === '/api/documents') {
        return send(201, {
          data: await services.createDocument(await readJson(request)),
        });
      }

      // POST: баримт баталгаажуулах
      const postMatch = url.pathname.match(/^\/api\/documents\/([^/]+)\/post$/);

      if (request.method === 'POST' && postMatch) {
        return send(200, {
          data: await services.postDocument(postMatch[1]),
        });
      }

      return send(404, {
        error: {
          code: 'NOT_FOUND',
          message: MESSAGES.NOT_FOUND,
        },
      });
    } catch (error) {
      if (error instanceof ApiError) {
        return send(error.status, {
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      if (
        error.code === 'INVALID_JSON' ||
        error.code === 'UNSUPPORTED_MEDIA_TYPE' ||
        error.code === 'PAYLOAD_TOO_LARGE'
      ) {
        const status = error.code === 'UNSUPPORTED_MEDIA_TYPE' ? 422 : 400;

        return send(status, {
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }

      logger.error?.(error);

      return send(500, {
        error: {
          code: 'INTERNAL_ERROR',
          message: MESSAGES.INTERNAL_ERROR,
        },
      });
    }
  };
}

async function readJson(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(
    request.headers['content-type'] || '',
  )) {
    const error = new Error('Content-Type must be application/json.');
    error.code = 'UNSUPPORTED_MEDIA_TYPE';
    throw error;
  }

  let body = '';

  for await (const chunk of request) {
    body += chunk;

    if (Buffer.byteLength(body) > 1024 * 1024) {
      const error = new Error('Request body is too large.');
      error.code = 'PAYLOAD_TOO_LARGE';
      throw error;
    }
  }

  try {
    return JSON.parse(body);
  } catch {
    const error = new Error('Request body must contain valid JSON.');
    error.code = 'INVALID_JSON';
    throw error;
  }
}

module.exports = { createServer, createHandler };
