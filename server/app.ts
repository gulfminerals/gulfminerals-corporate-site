import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import type { ServerConfig } from './config/env.js';
import { createApiRouter } from './routes/api.js';
import { escapeHtml } from './utils/escapeHtml.js';
import { routeSeoMap } from '../src/data/siteContent.js';
import { products } from '../src/data/products.js';

export function createBaseApp(config: ServerConfig) {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: config.isProd
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'", "'unsafe-inline'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: ["'self'", 'data:', 'blob:'],
              connectSrc: ["'self'"],
              objectSrc: ["'none'"],
              frameAncestors: ["'self'"],
            },
          }
        : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(compression());

  const apiCors = cors((req, callback) => {
    const rawOrigin = req.headers.origin;
    const origin = Array.isArray(rawOrigin) ? rawOrigin[0] : rawOrigin;
    const rawHost = req.headers.host;
    const host = Array.isArray(rawHost) ? rawHost[0] : rawHost;
    let isSameOrigin = false;
    if (origin && host) {
      try {
        isSameOrigin = new URL(origin).host === host;
      } catch {
        isSameOrigin = false;
      }
    }

    const allowed =
      !origin ||
      isSameOrigin ||
      config.allowedOrigins.length === 0 ||
      config.allowedOrigins.includes(origin) ||
      (!config.isProd && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));

    if (allowed) {
      callback(null, {
        origin: true,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Idempotency-Key'],
      });
    } else {
      callback(null, { origin: false });
    }
  });

  app.use('/api', apiCors, createApiRouter(config));

  // Return clean JSON 404 for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      ok: false,
      code: 'NOT_FOUND',
      message: 'API endpoint not found.',
    });
  });

  function resolveRequestBaseUrl(req: Request): string {
    const rawHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    if (rawHost) {
      const rawProto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
      const proto = rawProto === 'http' || rawProto === 'https' ? rawProto : 'https';
      return `${proto}://${rawHost}`;
    }
    return config.siteUrl || 'https://gulfminerals.net';
  }

  // Dynamic robots.txt & sitemap.xml from route & product data
  app.get('/robots.txt', (req: Request, res: Response) => {
    const base = resolveRequestBaseUrl(req);
    const body = ['User-agent: *', 'Allow: /', base ? `Sitemap: ${base}/sitemap.xml` : '']
      .filter(Boolean)
      .join('\n');
    res.type('text/plain').send(body);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const base = resolveRequestBaseUrl(req);
    const staticPaths = Object.keys(routeSeoMap);
    const productPaths = products.map((p) => `/products/${p.slug}`);
    const allPaths = [...staticPaths, ...productPaths];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPaths
  .map((p) => `  <url><loc>${escapeHtml(`${base}${p}`)}</loc></url>`)
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  return app;
}

export function attachErrorHandler(app: express.Express) {
  // Final safe error handler — never leak raw stack traces
  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    res.status(500).json({
      ok: false,
      code: 'SERVER_ERROR',
      message: 'An unexpected server error occurred. Please try again later.',
    });
  });
}
