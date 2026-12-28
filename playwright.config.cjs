const { defineConfig } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './tests',
  use: {baseURL: 'http://127.0.0.1:4187',browserName:'chromium'},
  webServer: {
    command: 'python3 scripts/preview.py --port 4187 --project gallery-test',
    url: 'http://127.0.0.1:4187/gallery-test/'
  }
});
