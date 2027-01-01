'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = require('@playwright/test');
const data = require('./data.js');

const APP_URL = pathToFileURL(path.join(__dirname, '../../index.html')).href;

/** What a person does in the app, by the names they read on the screen. */
class AppPage {
    constructor(page) {
        this.page = page;
        this.main = page.locator('#main');
        this.notice = page.locator('#notice');
        this.nav = page.getByRole('navigation', { name: 'Lists' });
        this.rows = this.main.locator('.account');
        this.names = this.main.locator('.account .username');
        this.dialog = page.locator('dialog');
        this.selection = this.main.getByRole('group', { name: 'Markers for the selected accounts' });
        this.search = this.main.getByRole('searchbox', { name: 'Search username' });
    }

    /** Opens the app and waits until it can be used. */
    async open() {
        await this.page.goto(APP_URL);
        await this.ready();
    }

    async ready() {
        // Until the app starts, the page only has a description without headings.
        await base.expect(this.main.getByRole('heading').first()).toBeVisible();
    }

    async reload() {
        await this.page.reload();
        await this.ready();
    }

    /** Presses "Open files" and picks the given files. */
    async add(...files) {
        const chooser = this.page.waitForEvent('filechooser');

        await this.page.getByRole('banner').getByRole('button', { name: 'Open files' }).click();
        await (await chooser).setFiles(files);
        await base.expect(this.notice).not.toContainText('Reading files');
    }

    /** The two snapshots most tests start from. */
    async addSnapshots() {
        await this.add(await data.earlier(), await data.later());
        await base.expect(this.notice).toContainText('2 new snapshots read.');
    }

    menuItem(title) {
        return this.nav.getByRole('button', { name: title });
    }

    async show(title) {
        await this.menuItem(title).click();
        await base.expect(this.main.getByRole('heading', { name: title })).toBeVisible();
    }

    row(username) {
        return this.rows.filter({ has: this.page.getByRole('button', { name: '@' + username, exact: true }) });
    }

    marker(username, name) {
        return this.row(username).getByRole('button', { name: name });
    }

    filter(name) {
        return this.main.getByRole('group', { name: 'Filter by marker' }).getByRole('button', { name: name });
    }

    async select(...usernames) {
        for (const username of usernames) {
            await this.page.getByRole('checkbox', { name: 'Select @' + username }).check();
        }
    }

    async undo() {
        await this.notice.getByRole('button', { name: 'Undo' }).click();
    }

    /** Presses a button that creates a file, and returns the file. */
    async download(button) {
        const started = this.page.waitForEvent('download');

        await button.click();

        return started;
    }
}

const test = base.test.extend({
    /** Errors of the page. Any left at the end makes the test fail: one that expects some empties it. */
    errors: async ({}, use) => {
        const errors = [];

        await use(errors);
        base.expect(errors, 'errors in the page').toEqual([]);
    },

    /** The app, just opened and without data. */
    app: async ({ page, errors }, use) => {
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
        page.on('request', (request) => /^(file|blob|data):/.test(request.url()) || errors.push('Network request: ' + request.url()));

        const app = new AppPage(page);

        await app.open();
        await use(app);
    }
});

module.exports = { test, expect: base.expect, AppPage, APP_URL };
