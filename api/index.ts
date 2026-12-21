import { loadConfig } from '../server/config/env.js';
import { createBaseApp, attachErrorHandler } from '../server/app.js';

const config = loadConfig();
const app = createBaseApp(config);
attachErrorHandler(app);

export default app;
