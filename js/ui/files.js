/**
 * Reading the files given by the user, writing markers and lists, and removing snapshots.
 */
(function (App) {
    'use strict';

    const t = App.i18n.t;
    const { state, accountSnapshots, find, loaded, compute } = App.page;
    const { dayLabel, el, withElements, fileName } = App.elements;
    const { notify, reportFailure, confirmRemoval } = App.notices;
    const { focusMain, setView, go } = App.navigation;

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

    /**
     * Something new is a success, unless some files were refused. Without anything
     * new, files already known are not a problem, while the others are.
     *
     * @param {ImportResult} result
     * @returns {NoticeType}
     */
    function importOutcome(result) {
        const isKnown = result.known > 0 || result.markerFiles > 0;

        if (result.problems.length) {
            return result.added.length || isKnown ? 'warning' : 'danger';
        }

        if (result.added.length || result.markers) {
            return 'success';
        }

        return isKnown ? 'info' : 'warning';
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
     * Snapshots saved by older versions lack the data that was not read then:
     * opening the same zip again adds it.
     *
     * @param {Snapshot} known
     * @param {Snapshot} snapshot
     */
    async function addMissingData(known, snapshot) {
        const hasMore = Object.keys(snapshot.lists).some((name) => !(name in known.lists))
            || (snapshot.audience && !known.audience) || (snapshot.interactions && !known.interactions);

        if (hasMore) {
            known.lists = { ...snapshot.lists, ...known.lists };
            Object.assign(
                known,
                snapshot.audience && { audience: snapshot.audience },
                snapshot.interactions && { interactions: snapshot.interactions }
            );
            await App.storage.putAll('snapshots', [known]);
        }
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

        notify('info', t('notice.reading'));

        for (const file of files) {
            const isZip = /\.zip$/i.test(file.name);

            if (isZip && fromFolder && !/^instagram-/i.test(file.name)) {
                result.ignored += 1;
                continue;
            }

            try {
                if (isZip) {
                    const snapshot = await App.parser.parseZip(file);

                    const known = find(snapshot.id);

                    if (known) {
                        await addMissingData(known, snapshot);
                        result.known += 1;
                    } else {
                        await App.storage.putAll('snapshots', [snapshot]);
                        state.snapshots.push(snapshot);
                        result.added.push(snapshot);

                        if (snapshot.skipped) {
                            result.problems.push(withElements('import.skipped', { file: fileName(file.name) }, { count: snapshot.skipped }));
                        }
                    }
                } else if (/\.json$/i.test(file.name) && file.size <= MAX_JSON_BYTES) {
                    if (!await importMarkers(file, result) && !fromFolder) {
                        result.problems.push(withElements('import.notMarkers', { file: fileName(file.name) }));
                    }
                } else if (!fromFolder) {
                    result.problems.push(withElements('import.notSupported', { file: fileName(file.name) }));
                }
            } catch (error) {
                window.console.error(error);
                result.problems.push(withElements(
                    error instanceof App.parser.ImportError ? error.code : 'error.generic',
                    // The entry is a file too, inside the zip.
                    { file: fileName(file.name), entry: fileName(error instanceof App.parser.ImportError ? String(error.params.entry) : '') }
                ));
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
        notify(importOutcome(result), importSummary(result));
    }

    /** @param {Date} date */
    function stampOf(date) {
        return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
            .map((part) => String(part).padStart(2, '0')).join('-');
    }

    /**
     * @param {string} name
     * @param {string} content
     * @param {string} type
     */
    function download(name, content, type) {
        const url = URL.createObjectURL(new Blob([content], { type: type }));
        const link = document.createElement('a');

        link.href = url;
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }

    /** @type {FilesModule['exportMarkers']} */
    async function exportMarkers() {
        const now = new Date();

        download(App.slug + '-markers-' + stampOf(now) + '.json', App.markers.serialize(), 'application/json');

        state.lastExport = now.getTime();
        await App.storage.putAll('settings', [{ name: 'lastExport', value: state.lastExport }]);
        App.layout.render();
        notify('success', t('notice.exported'));
    }

    /**
     * Writes the given rows of the open list. Separator and dates follow the browser and
     * not the language of the app: they must suit the spreadsheet that opens the file.
     *
     * @type {FilesModule['exportList']}
     */
    function exportList(rows) {
        const titles = { markers: t('csv.markedOn'), pendingRequests: t('csv.requestedOn') };
        const dateTitle = state.view === 'markers' || state.view === 'pendingRequests' ? titles[state.view] : t('csv.followedOn');
        // Markers are the ones of today, whatever snapshot is open.
        const day = state.view === 'markers' ? stampOf(new Date()) : loaded().current.date;
        const list = state.view.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase());
        const name = App.slug + '-' + list + '-' + day + '.csv';

        download(name, App.csv.accounts(state.account, rows, dateTitle, navigator.languages[0]), 'text/csv');
        notify('success', withElements('csv.exported', { file: fileName(name) }, { count: rows.length }));
    }

    /**
     * The zip on the device stays: opening it again brings the snapshot back.
     *
     * @param {Snapshot} snapshot
     */
    async function removeSnapshot(snapshot) {
        await App.storage.remove('snapshots', [snapshot.id]);
        state.snapshots = state.snapshots.filter((item) => item.id !== snapshot.id);
        compute();
        App.layout.render();
        // The pressed button is gone with its row.
        focusMain();
        notify('success', t('snapshots.removed', { date: dayLabel(snapshot) }));
    }

    /** @type {FilesModule['confirmRemoveSnapshot']} */
    function confirmRemoveSnapshot(snapshot) {
        confirmRemoval({
            title: t('snapshots.confirmTitle', { date: dayLabel(snapshot) }),
            content: [el('p', '', t('snapshots.confirmText'))],
            cancel: t('snapshots.cancel'),
            confirm: t('snapshots.confirm'),
            action: () => removeSnapshot(snapshot)
        });
    }

    /**
     * Removes all the snapshots of the account from the browser. Markers stay.
     * Undo lasts as long as the notice.
     *
     * @param {string} account
     */
    async function removeSnapshots(account) {
        const removed = state.snapshots.filter((item) => item.account === account);
        const { currentId, baseId } = state;

        await App.storage.remove('snapshots', removed.map((item) => item.id));
        state.snapshots = state.snapshots.filter((item) => item.account !== account);
        compute();
        // Another account, or the welcome page when there is none.
        go('overview');
        notify('success', t('removeAll.done', { account: account }), () => {
            App.storage.putAll('snapshots', removed).then(() => {
                // Pressing the button twice must not add them twice.
                state.snapshots.push(...removed.filter((item) => !find(item.id)));
                Object.assign(state, { account: account, currentId: currentId, baseId: baseId });
                compute();
                go('snapshots');
                notify('success', t('removeAll.undone', { account: account }));
            }).catch(reportFailure);
        });
    }

    /** @type {FilesModule['confirmRemoveSnapshots']} */
    function confirmRemoveSnapshots() {
        const account = state.account;

        confirmRemoval({
            title: t('removeAll.title'),
            content: [
                el('p', 'text-break', t('removeAll.text', { count: accountSnapshots().length, account: account })),
                el('p', '', t('removeAll.files')),
                el('p', '', t('removeAll.markers')),
                el('p', '', t('removeAll.undo'))
            ],
            cancel: t('removeAll.cancel'),
            confirm: t('removeAll.confirm'),
            action: () => removeSnapshots(account)
        });
    }

    App.files = {
        importFiles: importFiles,
        exportMarkers: exportMarkers,
        exportList: exportList,
        confirmRemoveSnapshot: confirmRemoveSnapshot,
        confirmRemoveSnapshots: confirmRemoveSnapshots
    };
}(globalThis.App));
