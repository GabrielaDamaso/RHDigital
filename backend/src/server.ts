import { createApp } from './app.js';
import { config } from './config.js';

createApp().listen(config.port, () => {
  console.log(`RH Digital API disponível em http://localhost:${config.port}`);
});
