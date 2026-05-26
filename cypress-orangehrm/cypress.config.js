const { defineConfig } = require('cypress')

module.exports = defineConfig({
  // ─── Reporter ────────────────────────────────────────────────────────────────
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    charts: true,
    reportPageTitle: 'OrangeHRM Test Report',
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
    reportDir: 'cypress/reports',
    overwrite: false,
    html: true,
    json: true,
  },

  // ─── E2E Configuration ────────────────────────────────────────────────────────
  e2e: {
    baseUrl: 'https://opensource-demo.orangehrmlive.com',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/reports/screenshots',
    videosFolder: 'cypress/reports/videos',

    // ─── Timeouts ──────────────────────────────────────────────────────────────
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    pageLoadTimeout: 30000,

    // ─── Viewport ──────────────────────────────────────────────────────────────
    viewportWidth: 1440,
    viewportHeight: 900,

    // ─── Retry Config ──────────────────────────────────────────────────────────
    retries: {
      runMode: 2,
      openMode: 0,
    },

    // ─── Video ─────────────────────────────────────────────────────────────────
    video: true,
    videoCompression: 32,

    // ─── Screenshots ───────────────────────────────────────────────────────────
    screenshotOnRunFailure: true,

    setupNodeEvents(on, config) {
      // ── Reporter plugin ──────────────────────────────────────────────────────
      require('cypress-mochawesome-reporter/plugin')(on)

      // ── Environment variable overrides ───────────────────────────────────────
      const env = process.env.TEST_ENV || 'staging'
      const envConfig = require(`./cypress/config/${env}.json`)
      config.baseUrl = envConfig.baseUrl
      config.env = { ...config.env, ...envConfig }

      // ── Tag filtering ────────────────────────────────────────────────────────
      on('before:run', (details) => {
        console.log('\n========================================')
        console.log(`  OrangeHRM Test Run — ${env.toUpperCase()}`)
        console.log(`  Browser : ${details.browser?.displayName || 'Electron'}`)
        console.log(`  Specs   : ${details.specs?.length || 0}`)
        console.log('========================================\n')
      })

      return config
    },
  },

  // ─── Environment Variables (defaults) ────────────────────────────────────────
  env: {
    adminUser: 'Admin',
    adminPassword: 'admin123',
    tags: '',
  },
})
