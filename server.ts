import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { loadConfig } from './server/config/env.js';
import { createBaseApp, attachErrorHandler } from './server/app.js';
import { escapeHtml } from './server/utils/escapeHtml.js';
import { routeSeoMap } from './src/data/siteContent.js';
import { products } from './src/data/products.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = loadConfig();
const app = createBaseApp(config);

function resolveMetaForPath(urlPath: string): { title: string; description: string } {
  const clean = urlPath.split('?')[0].replace(/\/+$/, '') || '/';
  if (routeSeoMap[clean]) return routeSeoMap[clean];
  if (clean.startsWith('/products/')) {
    const slug = clean.slice('/products/'.length);
    const prod = products.find((p) => p.slug === slug);
    if (prod) {
      return { title: prod.seoTitle, description: prod.seoDescription };
    }
  }
  return routeSeoMap['/'];
}

function injectRouteSeo(html: string, reqPath: string): string {
  const meta = resolveMetaForPath(reqPath);
  const canonical = config.siteUrl ? `${config.siteUrl}${reqPath.split('?')[0]}` : reqPath.split('?')[0];
  const headTags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
  ].join('\n    ');

  return html
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta property="og:title"[^>]*>/, '')
    .replace(/<meta property="og:description"[^>]*>/, '')
    .replace('<!--SEO_HEAD-->', headTags);
}

async function startServer() {
  if (!config.isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).send(injectRouteSeo(html, req.originalUrl));
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = fs.existsSync(path.join(__dirname, 'index.html'))
      ? __dirname
      : path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    const fallbackDistHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf-8')
      : fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');

    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        index: false,
      }),
    );

    app.use('*', (req, res) => {
      res.status(200).set({ 'Content-Type': 'text/html' }).send(injectRouteSeo(fallbackDistHtml, req.originalUrl));
    });
  }

  attachErrorHandler(app);

  const server = app.listen(config.port, '0.0.0.0', () => {
    console.log(
      JSON.stringify({
        ts: new Date().toISOString(),
        event: 'server_started',
        port: config.port,
        mode: config.nodeEnv,
      }),
    );
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
