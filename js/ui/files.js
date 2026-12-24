/**
 * Reading the files given by the user, writing the markers file and removing snapshots.
 */
(function (App) {
    'use strict';

    const t = App.i18n.t;
    const { state, find, compute } = App.page;
    const { dayLabel } = App.elements;
    const { notify } = App.notices;
    const { setView } = App.navigation;

    const MAX_JSON_BYTES = 20 * 1024 * 1024;

    /**
     * @param {File} file
     * @param {ImportResult} result
     * @returns {Promise<boolean>}
     */
    async function importMarkers(file, result) {
        const content = App.markers.parse(await file.text());

        if (!content) {
            return false;
        }

        result.markers += await App.markers.importFile(content);
        result.markerFiles += 1;

        if (content.exportedAt > state.lastExport) {
            state.lastExport = content.exportedAt;
            await App.storage.putAll('settings', [{ name: 'lastExport', value: state.lastExport }]);
        }

        return true;
    }

    /** @param {ImportResult} result */
    function importSummary(result) {
        const lines = [];

        if (result.added.length) {
            lines.push(t('import.added', { count: result.added.length }));
        }

        if (result.known) {
            lines.push(t('import.known', { count: result.known }));
        }

        if (result.markerFiles) {
            lines.push(result.markers
                ? t('import.markers', { count: result.markers })
                : t('import.markersKnown'));
        }

        if (result.ignored) {
            lines.push(t('import.ignored', { count: result.ignored }));
        }

        lines.push(...result.problems);

        return lines.length ? lines : [t('import.nothing')];
    }

    /**
     * Reads zips and markers files. From a folder, files that clearly belong to
     * something else are skipped; files picked one by one are always tried.
     *
     * @type {FilesModule['importFiles']}
     */
    async function importFiles(files, fromFolder) {
        /** @type {ImportResult} */
        const result = { added: [], known: 0, markers: 0, markerFiles: 0, ignored: 0, problems: [] };

        notify(t('notice.reading'));

        for (const file of files) {
            const isZip = /\.zip$/i.test(file.name);

            if (isZip && fromFolder && !/^instagram-/i.test(file.name)) {
                result.ignored += 1;
                continue;
            }

            try {
                if (isZip) {
                    const snapshot = await App.parser.parseZip(file);

                    if (find(snapshot.id)) {
                        result.known += 1;
                    } else {
                        await App.storage.putAll('snapshots', [snapshot]);
                        state.snapshots.push(snapshot);
                        result.added.push(snapshot);

                        if (snapshot.skipped) {
                            result.problems.push(t('import.skipped', { file: file.name, count: snapshot.skipped }));
                        }
                    }
                } else if (/\.json$/i.test(file.name) && file.size <= MAX_JSON_BYTES) {
                    if (!await importMarkers(file, result) && !fromFolder) {
                        result.problems.push(t('import.notMarkers', { file: file.name }));
                    }
                } else if (!fromFolder) {
                    result.problems.push(t('import.notSupported', { file: file.name }));
                }
            } catch (error) {
                window.console.error(error);
                result.problems.push(error instanceof App.parser.ImportError
                    ? t(error.code, { file: file.name, ...error.params })
                    : t('error.generic', { file: file.name }));
            }
        }

        if (result.added.length) {
            const newest = result.added.reduce((a, b) => (b.time > a.time ? b : a));
            state.account = newest.account;
            state.currentId = null;
            state.baseId = null;
            setView('overview');
        }

        compute();
        App.layout.render();
        notify(importSummary(result));
    }

    /** @type {FilesModule['exportMarkers']} */
    async function exportMarkers() {
        const now = new Date();
        const stamp = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
            .map((part) => String(part).padStart(2, '0')).join('-');
        const url = URL.createObjectURL(new Blob([App.markers.serialize()], { type: 'application/json' }));
        const link = document.createElement('a');

        link.href = url;
        link.download = App.slug + '-markers-' + stamp + '.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);

        state.lastExport = now.getTime();
        await App.storage.putAll('settings', [{ name: 'lastExport', value: state.lastExport }]);
        App.layout.render();
        notify(t('notice.exported'));
    }

    /** @type {FilesModule['removeSnapshot']} */
    async function removeSnapshot(snapshot) {
        if (!window.confirm(t('snapshots.confirmRemove', { date: dayLabel(snapshot) }))) {
            return;
        }

        await App.storage.remove('snapshots', snapshot.id);
        state.snapshots = state.snapshots.filter((item) => item.id !== snapshot.id);
        compute();
        App.layout.render();
        notify(t('snapshots.removed', { date: dayLabel(snapshot) }));
    }

    App.files = {
        importFiles: importFiles,
        exportMarkers: exportMarkers,
        removeSnapshot: removeSnapshot
    };
}(globalThis.App));
