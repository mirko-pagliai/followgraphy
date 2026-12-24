import process from 'node:process';
import { defineConfig, devices } from '@playwright/test';

// Interface tests: they open index.html from the disk, as a double click does.
export default defineConfig({
    testDir: 'tests/ui',
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    timeout: 15000,
    use: {
        ...devices['Desktop Chrome'],
        // Texts and dates must not depend on the computer.
        locale: 'en-GB',
        timezoneId: 'Europe/Rome',
        colorScheme: 'light',
        screenshot: 'only-on-failure'
    }
});
