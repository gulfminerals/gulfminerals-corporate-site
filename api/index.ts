import { loadConfig } from '../server/config/env';
import { createBaseApp, attachErrorHandler } from '../server/app';

const config = loadConfig();
const app = createBaseApp(config);
attachErrorHandler(app);

export default app;
