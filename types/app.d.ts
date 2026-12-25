/**
 * Types shared by the scripts in js/, for the type checker and the editors only:
 * the app never loads this file.
 *
 * Each script adds one module to the global `App`. The interfaces below are the
 * contracts of those modules: their functions refer to them with
 * `@type {AnalysisModule['compare']}`, so that a signature is written only once.
 */

// --- Snapshots ------------------------------------------------------------

type ExportFormat = 'json' | 'html';

/** Username -> date of the follow or of the request, in seconds. 0 when the export has no date. */
type AccountMap = Map<string, number>;

/** A label with its value, or a group of them. */
interface LabelValue {
    label?: string;
    value?: string;
    dict?: LabelValue[];
}

/** What the user did with the contents of each account. Only accounts of the lists, with at least one. */
type InteractionMap = Map<string, { likes: number; comments: number }>;

/** The lists of an export. The optional ones are missing when the export does not have them. */
interface SnapshotLists {
    followers: AccountMap;
    following: AccountMap;
    recentlyUnfollowed?: AccountMap;
    pendingRequests?: AccountMap;
    closeFriends?: AccountMap;
    favorites?: AccountMap;
}

type ListName = keyof SnapshotLists;

/** Lists where the user put the accounts they care about, on Instagram. */
type CloseList = 'closeFriends' | 'favorites';

/** An export, whatever its format: JSON and HTML give the same shape. Saved in the browser as it is. */
interface Snapshot {
    /** Equal for copies of the same export. */
    id: string;
    /** Account the export belongs to. */
    account: string;
    /**
     * When the export was generated (milliseconds), by the clock of the zip read
     * as UTC. The real moment is given by `App.analysis.momentOf`.
     */
    time: number;
    /** Export date (YYYY-MM-DD). */
    date: string;
    /** Missing in the snapshots saved by the first versions: they were all JSON. */
    format?: ExportFormat;
    fileName: string;
    /** Entries that could not be read. */
    skipped: number;
    lists: SnapshotLists;
    /** Only when the export has the insights, which Instagram gives to professional accounts. */
    audience?: Audience;
    /** Only when the export has likes or comments. */
    interactions?: InteractionMap;
}

/** `share` is from 0 to 1. Names are in the language Instagram had. */
type AudienceShare = { name: string; share: number };

/** The followers as a whole, in the period chosen by Instagram (about 90 days). */
interface Audience {
    /** As written by Instagram, such as "25 Sep - 23 Dec". */
    period: string;
    /** Accounts that started and stopped following. */
    follows: { gained: number; lost: number } | null;
    genders: { men: number; women: number } | null;
    ages: AudienceShare[];
    /** Only the first five, as the countries. */
    cities: AudienceShare[];
    countries: AudienceShare[];
}

/**
 * One entry of a list as it is in the JSON exports. The HTML reader gives the same
 * shape: there, a null timestamp is a date that cannot be understood.
 */
interface ExportEntry {
    title?: string;
    timestamp?: number | null;
    string_list_data?: { href?: string; value?: string; timestamp?: number | null }[];
    label_values?: LabelValue[];
    /** Only in the insights: label -> value. */
    string_map_data?: Record<string, { value: string }>;
}

// --- Markers --------------------------------------------------------------

type MarkerStatus = 'whitelist' | 'unfollow' | 'later' | 'deactivated';

/** Marker and note of an account, saved in the browser and in the markers files. */
interface Marker {
    /** Account the exports belong to. */
    account: string;
    /** Account the marker is about. */
    username: string;
    /** Empty when there is only a note, or when the marker was removed. */
    status: MarkerStatus | '';
    note: string;
    /** Last change of the status (milliseconds). */
    markedAt: number;
    /** `time` of the latest snapshot when the status was changed. */
    snapshotTime: number;
    /** Last change of any kind (milliseconds): the most recent record wins. */
    updatedAt: number;
}

/** Empty when undecided. */
type RenameDecision = '' | 'confirmed' | 'rejected';

/** What the user decided about a change of username. Saved as the markers. */
interface RenameRecord {
    account: string;
    /** See `App.analysis.renameKey`. */
    key: string;
    from: string;
    to: string;
    decision: RenameDecision;
    updatedAt: number;
}

interface MarkersFile {
    exportedAt: number;
    markers: Marker[];
    renames: RenameRecord[];
}

// --- Lists and comparisons ------------------------------------------------

type RenamePair = { from: string; to: string };

type Rename = RenamePair & { timestamp: number };

type GoneReason = 'unfollowed' | 'vanished' | 'unknown';

type UnfollowCheck = GoneReason | 'waiting' | 'pending' | 'refollowed' | 'renamed';

/** An account in a list. `timestamp` is in seconds, 0 when unknown. */
interface Row {
    username: string;
    timestamp: number;
    /** Only in `stoppedFollowing`. */
    reason?: GoneReason;
    /** Only in `lostFollowers`: the account may have disappeared by itself. */
    vanished?: boolean;
}

type SituationList = 'notFollowingBack' | 'fans' | 'mutuals' | 'pendingRequests';

type ChangesList = 'lostFollowers' | 'newFollowers' | 'returnedFollowers' | 'stoppedFollowing' | 'newFollowing';

type SituationLists = Record<SituationList, Row[]>;

type ChangesLists = Record<ChangesList, Row[]>;

/** A snapshot, or a precise moment in milliseconds. */
type Moment = Snapshot | { time: number; date?: undefined };

/** The exact time of an event, or the two moments it happened between. */
type EventTime =
    | { time: number; from?: undefined; to?: undefined }
    | { time?: undefined; from: Moment | null; to: Moment };

type FollowList = 'followers' | 'following';

type FollowEventType = 'started' | 'restarted' | 'stopped' | 'missing' | 'reappeared';

/** `at` is only for sorting. */
type FollowEvent = EventTime & {
    list: FollowList;
    type: FollowEventType;
    at: number;
    reason?: GoneReason | '';
    rename?: undefined;
};

type AccountEvent = EventTime & {
    list?: undefined;
    type: 'requested' | 'renamed';
    at: number;
    reason?: undefined;
    rename?: Rename;
};

type HistoryEvent = FollowEvent | AccountEvent;

// --- Charts ---------------------------------------------------------------

type Period = 'week' | 'month';

/** How the accounts you follow got to follow you. */
interface FollowBacks {
    /** Days between your follow and theirs, in order. 1 is within 24 hours. */
    days: number[];
    /** Accounts that already followed you. */
    theyFirst: number;
    /** Mutuals whose dates do not tell who was first. */
    unknown: number;
    /** Accounts that do not follow you. */
    missing: number;
}

/** Accounts that followed back between two days, both included. `reached` counts those before too. */
interface DayGroup {
    from: number;
    to: number;
    count: number;
    reached: number;
}

/** New followers in a week or month. `end` is its last day. */
interface PeriodCount {
    start: Date;
    end: Date;
    count: number;
    /** Not over yet when the export was made. */
    isPartial: boolean;
}

// --- Interface ------------------------------------------------------------

type View = 'overview' | 'trends' | 'audience' | SituationList | ChangesList | 'markers' | 'renames' | 'snapshots' | 'guide';

type Filter = 'all' | 'todo' | MarkerStatus;

type SortOrder = 'oldest' | 'newest' | 'name' | 'interactions';

type Tone = 'muted' | 'warn' | 'ok';

/** What the open page shows, computed again after any change. */
interface PageData {
    current: Snapshot;
    base: Snapshot | null;
    latest: Snapshot;
    renames: (Rename & { snapshot: Snapshot })[];
    /** Old usernames of the renames still to be confirmed. */
    renamedFrom: Set<string>;
    /** The changes are there only when there is a snapshot to compare with. */
    lists: SituationLists & Partial<ChangesLists>;
}

interface PageState {
    snapshots: Snapshot[];
    /** Empty until there is a snapshot. */
    account: string;
    currentId: string | null;
    baseId: string | null;
    view: View;
    filter: Filter;
    search: string;
    sort: SortOrder;
    minDays: number;
    /** Columns of the new followers chart. */
    period: Period;
    limit: number;
    lastExport: number;
    language: string;
    persistent: boolean;
    /** Username whose note is being edited. */
    openNote: string | null;
    /** Usernames ticked in the open list. */
    selected: Set<string>;
    data: PageData | null;
}

interface ImportResult {
    added: Snapshot[];
    known: number;
    markers: number;
    markerFiles: number;
    ignored: number;
    problems: JQuery[];
}

// --- Modules --------------------------------------------------------------

/** Values for the placeholders of a message. `count` also selects the plural form. */
type MessageParams = { count?: number; [name: string]: string | number | undefined };

type Messages = Record<string, string>;

interface I18nModule {
    number(value: number): string;
    add(code: string, messages: Messages): void;
    available(): { code: string; name: string }[];
    detect(preferred?: readonly string[]): string;
    use(code: string, preferred?: readonly string[]): void;
    language(): string;
    date(date: Date, tag?: string): string;
    dateRange(from: Date, to: Date): string;
    shortDate(date: Date): string;
    month(date: Date): string;
    shortMonth(date: Date): string;
    /** From 0 to 1. Without decimals, unless some are asked for. */
    percent(value: number, decimals?: number): string;
    firstWeekday(): number;
    t(key: string, params?: MessageParams): string;
}

interface HtmlReaderModule {
    readEntries(html: string): ExportEntry[] | null;
    /** The HTML of each entry, for pages with more than labels. */
    readBlocks(html: string): string[];
    /** Values of a page made of labels and values, such as the insights. */
    readValues(html: string): string[];
}

interface InteractionKind {
    counts: 'likes' | 'comments';
    /** Where the account is: owner of a post, title of the entry, or in a comment. */
    shape: 'owner' | 'title' | 'comment';
}

interface InteractionsModule {
    /** What a file of the export has, from its path without extension. Undefined when it is of no use here. */
    kindOf(path: string): InteractionKind | undefined;
    /** Entries are objects in JSON and pieces of page in HTML. Only `known` accounts are kept. */
    read(files: (InteractionKind & { entries: (ExportEntry | string)[] })[], known: Set<string>): InteractionMap;
}

interface AudienceModule {
    /** From the values of `audience_insights`, in their order. Null when there is nothing to show. */
    read(values: string[]): Audience | null;
}

interface ImportError extends Error {
    /** Key of the translated message. */
    code: string;
    params: MessageParams;
}

interface ParserModule {
    parseZip(file: File): Promise<Snapshot>;
    fixEncoding(text: string): string;
    ImportError: new (code: string, params?: MessageParams) => ImportError;
    USERNAME: RegExp;
}

interface AnalysisModule {
    DELETED_PREFIX: string;
    momentOf(snapshot: Snapshot): number;
    precisionOf(...snapshots: Snapshot[]): number;
    isLater(timestamp: number, other: number, precision: number): boolean;
    profileUrl(username: string): string;
    renameKey(from: string, to: string): string;
    detectRenames(base: Snapshot, current: Snapshot): Rename[];
    describe(snapshot: Snapshot): SituationLists;
    compare(base: Snapshot, current: Snapshot, rejected: Set<string>): ChangesLists;
    checkUnfollow(username: string, marker: Marker, latest: Snapshot | null, renamedFrom: Set<string>): UnfollowCheck;
    accountHistory(snapshots: Snapshot[], username: string, rejected: Set<string>): { username: string; events: HistoryEvent[] };
}

interface TrendsModule {
    followBacks(snapshot: Snapshot): FollowBacks;
    groupDays(days: number[]): DayGroup[];
    /** Day by which at least that percentage had followed back. `days` is sorted and not empty. */
    dayReaching(days: number[], percentage: number): number;
    /** From the first follower to the export, also the periods without any. `firstWeekday` is 0 for Sunday. */
    newFollowers(snapshot: Snapshot, period: Period, firstWeekday: number): { periods: PeriodCount[]; unknown: number };
    /** Round whole numbers from 0 to at least `highest`. */
    axisTicks(highest: number): number[];
}

type Setting = { name: string; value: string | number };

/** What is saved in the browser, by store. */
interface SavedData {
    snapshots: Snapshot[];
    markers: Marker[];
    renames: RenameRecord[];
    settings: Setting[];
}

interface StorageModule {
    init(): Promise<boolean>;
    loadAll(): Promise<SavedData>;
    putAll<Store extends keyof SavedData>(store: Store, records: SavedData[Store]): Promise<void>;
    remove(store: keyof SavedData, keys: IDBValidKey[]): Promise<void>;
}

type MarkerChanges = Partial<Pick<Marker, 'status' | 'note'>>;

interface MarkersModule {
    MAX_NOTE: number;
    isActive(marker: Marker | undefined): boolean;
    active(account: string): Marker[];
    get(account: string, username: string): Marker | undefined;
    update(account: string, username: string, changes: MarkerChanges, snapshotTime: number): Promise<void>;
    setStatus(account: string, usernames: string[], status: Marker['status'], snapshotTime: number): Promise<Marker[]>;
    restore(account: string, username: string, known: Marker | undefined): Promise<void>;
    clear(account: string): Promise<Marker[]>;
    restoreAll(records: Marker[]): Promise<void>;
    decideRename(account: string, rename: RenamePair, decision: RenameDecision): Promise<void>;
    serialize(): string;
    parse(text: string): MarkersFile | null;
    load(records: Pick<SavedData, 'markers' | 'renames'>): void;
    importFile(content: MarkersFile): Promise<number>;
    decision(account: string, rename: RenamePair): RenameDecision;
    rejectedKeys(account: string): Set<string>;
    changedSince(time: number): number;
}

interface CsvModule {
    separator(locale?: string): string;
    /** `locale` is the regional format of who opens the file. */
    build(table: string[][], locale?: string): string;
    /** `dateTitle` is the heading of the dates, whose meaning depends on the list. */
    accounts(account: string, rows: Row[], dateTitle: string, locale?: string): string;
}

type Theme = 'light' | 'dark';

interface ThemeModule {
    current(): Theme;
    toggle(): void;
    onChange(listener: () => void): void;
}

// Modules of the interface, in js/ui/. Each one uses only those before it, with one
// exception: `App.layout.render()`, called by whoever changes what the page shows.

interface PageModule {
    /** Language choice that follows the browser. */
    AUTO: string;
    /** Accounts shown at a time in a list. */
    PAGE_SIZE: number;
    STATUSES: MarkerStatus[];
    SORT_ORDERS: SortOrder[];
    FILTERS: Filter[];
    SECTIONS: { situation: SituationList[]; changes: ChangesList[] };
    LIST_VIEWS: View[];
    VIEWS: View[];
    state: PageState;
    accountSnapshots(): Snapshot[];
    find(id: string | null): Snapshot | null;
    loaded(): PageData;
    compute(): void;
    checkOf(username: string, marker: Marker): UnfollowCheck;
    /** Which of these lists the account is in, in the latest snapshot. */
    closeListsOf(username: string): CloseList[];
    /** From the latest snapshot that has them. */
    interactions(): InteractionMap | undefined;
    isOldEnough(row: Row): boolean;
    matchesFilter(username: string, filter: Filter): boolean;
    sortRows(rows: Row[]): Row[];
}

interface ElementsModule {
    ROW_CLASS: string;
    ICONS: Record<View | Filter | FollowList | CloseList, string>;
    formatOf(snapshot: Snapshot): ExportFormat;
    dayLabel(snapshot: Snapshot): string;
    el<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, className?: string, text?: string): JQuery<HTMLElementTagNameMap[Tag]>;
    withElements(key: string, elements: Record<string, JQuery>, params?: MessageParams): JQuery;
    fileName(name: string): JQuery;
    icon(name: string): JQuery;
    button(text: string, className?: string, iconName?: string): JQuery<HTMLButtonElement>;
    toggleClass(name: string, active: boolean): string;
    badge(text: string, tone: Tone, iconName?: string): JQuery;
    closeBadges(username: string): JQuery[];
    interactionTexts(username: string): JQuery;
    heading(view: View | null, title: string, help?: string): JQuery;
    isDeleted(username: string): boolean;
    profileLink(username: string, className: string, ...content: (JQuery | Text | string)[]): JQuery;
}

interface RemovalQuestion {
    title: string;
    content: JQuery[];
    cancel: string;
    confirm: string;
    action: () => Promise<void>;
}

interface NoticesModule {
    confirmRemoval(question: RemovalQuestion): void;
    notify(lines: string | JQuery | (string | JQuery)[], undo?: () => void): void;
    reportFailure(error: unknown): void;
}

interface NavigationModule {
    viewInAddress(): View;
    setView(view: View): void;
    toggleMenu(isOpen: boolean): void;
    focusMain(): void;
    /** Scrolls to the section named in the address, if any. */
    showSection(): void;
    /** Draws the view named in the address, after it changed. */
    openAddress(): void;
    go(view: View): void;
}

interface MarkingModule {
    CHECK_TONES: Record<UnfollowCheck, Tone>;
    markSelected(status: Marker['status']): Promise<void>;
    confirmClearMarkers(): void;
    markerButtons(username: string): JQuery[];
    checkBadge(username: string): JQuery;
    noteEditor(username: string, note: string): JQuery;
}

interface HistoryModule {
    showHistory(clicked: string): void;
}

interface ListModule {
    renderList($main: JQuery, rows: Row[]): void;
}

interface FilesModule {
    importFiles(files: File[], fromFolder: boolean): Promise<void>;
    exportMarkers(): Promise<void>;
    exportList(rows: Row[]): void;
    removeSnapshot(snapshot: Snapshot): Promise<void>;
    confirmRemoveSnapshots(): void;
}

interface AudiencePageModule {
    renderAudience($main: JQuery): void;
}

interface PagesModule {
    renderWelcome($main: JQuery): void;
    renderOverview($main: JQuery): void;
    renderMarkers($main: JQuery): void;
    renderRenames($main: JQuery): void;
    renderSnapshots($main: JQuery): void;
    renderGuide($main: JQuery): void;
}

interface ChartsModule {
    renderTrends($main: JQuery): void;
}

interface LayoutModule {
    useLanguage(choice: string): void;
    renderTheme(): void;
    renderLanguage(): void;
    render(): void;
}

interface AppModules {
    name: string;
    slug: string;
    /** From the VERSION file. See tools/build-version.js. */
    version: string;
    databaseName: string;
    markersFormat: string;
    theme: ThemeModule;
    i18n: I18nModule;
    htmlReader: HtmlReaderModule;
    parser: ParserModule;
    analysis: AnalysisModule;
    audience: AudienceModule;
    interactions: InteractionsModule;
    trends: TrendsModule;
    storage: StorageModule;
    markers: MarkersModule;
    csv: CsvModule;
    /** The guide of each language, as HTML. See tools/build-guide.js. */
    guide: Record<string, string>;
    page: PageModule;
    elements: ElementsModule;
    notices: NoticesModule;
    navigation: NavigationModule;
    marking: MarkingModule;
    history: HistoryModule;
    list: ListModule;
    files: FilesModule;
    pages: PagesModule;
    charts: ChartsModule;
    audiencePage: AudiencePageModule;
    layout: LayoutModule;
}

declare var App: AppModules;

// --- Libraries ------------------------------------------------------------

interface ZipEntry {
    name: string;
    dir: boolean;
    date: Date | null;
    async(type: 'string'): Promise<string>;
}

/** Only what the app uses of JSZip. */
declare var JSZip: {
    loadAsync(data: ArrayBuffer): Promise<{ files: Record<string, ZipEntry> }>;
};
