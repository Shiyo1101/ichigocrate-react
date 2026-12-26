/* tslint:disable */
/* eslint-disable */

/**
 * ichigocrate を 1 台抱えるランナー。JS から `new IchigoCrateRunner(canvas)` で生成。
 */
export class IchigoCrateRunner {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * 実行中プログラムを中断する (ESC 相当)。暴走停止に使う。
     */
    break(): void;
    /**
     * REPL の 1 行を直接実行する (画面エディタを介さない最もクリーンな経路)。
     * 実行中・入力待ち中は無視される。
     */
    exec(line: string): void;
    /**
     * 画面 (VRAM) を文字列スナップショットとして取得する。各行の末尾空白は
     * 詰め、行は改行で連結する。印字不能・グラフィック文字は `?` に潰す。
     */
    getScreenText(): string;
    /**
     * 変数 A-Z の値を取得する (`name` の先頭 1 文字、大小無視)。
     */
    getVar(name: string): number;
    /**
     * 現在カナモードか (タイトル表示などに使う)。
     */
    is_kana(): boolean;
    /**
     * LED が点灯中か (`LED 1` で true)。実機 LED の代わりにフロント側が画面枠を
     * 赤くするなどの表示に使う (枠描画はフロントの責務)。
     */
    is_led(): boolean;
    /**
     * INKEY()/BTN() 用の物理キー押下。`code` は IchigoCrate のキーコード
     * (例: 28=←, 32=スペース, 88='X')。
     */
    keyDown(code: number): void;
    /**
     * INKEY()/BTN() 用の物理キー解放。
     */
    keyUp(code: number): void;
    /**
     * 複数行をまとめて投入する (行番号付きは LIST 領域へ格納される)。
     */
    loadProgram(text: string): void;
    /**
     * `canvas` を描画先に紐付けてランナーを生成する。canvas の解像度は論理
     * 画面サイズ (IMG_W×IMG_H) に設定し、拡大表示は CSS 側に委ねる。
     *
     * `storage_prefix` は SAVE/LOAD/FILES の localStorage キー接頭辞 (複数
     * インスタンスのスロット分離用、既定 "")。`persist` が false なら永続化せず
     * セッション内のみ有効な揮発ストレージになる (既定 true)。
     */
    constructor(canvas: HTMLCanvasElement, storage_prefix?: string | null, persist?: boolean | null);
    /**
     * 実行時エラーのコールバックを登録する。`cb({ code, message })` が、即時文
     * (`exec`/`type` の改行確定) または RUN 中のプログラムが停止理由付きで止まった
     * ときに呼ばれる。`code` は IchigoJam 標準のエラー番号 (1..=12)、`message` は
     * 画面表示と同じ文言。`null`/未指定で解除。
     *
     * ESC=Break による中断は意図的操作なのでエラーとしては通知しない (画面には
     * 従来どおり `Break in NN` が出る)。
     */
    onError(cb?: Function | null): void;
    /**
     * 画面出力ストリーミングのコールバックを登録する。`cb(chunk: string)` が
     * フレームごとに新規出力分を受け取る。流れるのは PRINT・エラー表示・OK・LIST などの
     * 出力と、Enter で確定した行 (REPL で打った行・INPUT の答え)。`null`/未指定で解除。
     *
     * core が記録した出力をそのまま流すので、CLS や LOCATE でカーソルが戻っても
     * 取りこぼさない。カナやグラフィックの文字は `?` になる。画面そのものの状態は
     * [`get_screen_text`] で取る。
     */
    onPrint(cb?: Function | null): void;
    /**
     * キーイベントを 1 件処理する。`code` は `KeyboardEvent.code` (物理キー位置)、
     * `shift`/`alt` は対応する修飾キー状態、`pressed` は keydown=true / keyup=false。
     *
     * 物理キー位置で keymap を引くため、`KBD` コマンドの US/JA 切替が OS の
     * 入力レイアウトに依らず効く。
     *
     * `caps_lock` は `KeyboardEvent.getModifierState("CapsLock")` を渡す (省略可)。
     * macOS のブラウザは CapsLock の keydown/keyup が不規則なので、押下ではなく
     * 状態の変化で CAPS を反転する。
     */
    on_key(code: string, shift: boolean, alt: boolean, pressed: boolean, caps_lock?: boolean | null): void;
    /**
     * 端子が出している 0 / 1。`port` は `OUT` の番号 (1〜6 = OUT1〜6、7 = LED、
     * 8〜11 = IN1〜4)。入力になっている端子と、無い番号は `undefined`。
     */
    output(port: number): boolean | undefined;
    /**
     * メモリ (PEEK 相当) を読む。
     */
    peek(addr: number): number;
    /**
     * 押しているキーをすべて離したことにする (BTN() がすべて 0 になる)。
     *
     * キーを押したままフォーカスが外れると、keyup が届かず BTN() が押しっぱなしに
     * なる。canvas やウィンドウのフォーカスが外れたとき、タブが裏に回ったときに呼ぶ。
     */
    releaseKeys(): void;
    /**
     * 実機の RESET ボタン (電源 ON/OFF による再起動) 相当。LED・画面・
     * カナ入力・VIDEO 設定なども含めて丸ごと起動直後の状態へ戻る。
     */
    reset(): void;
    /**
     * `RUN` 相当。格納済みプログラムの実行を開始する。
     */
    run(): void;
    /**
     * 本体のボタンを押す / 離す。`BTN(0)` で読める。押したまま `reset()` すると、
     * 実機と同じく 2 秒後にスロット 0 のプログラムを自動で実行する (ESC で取り消し)。
     */
    setButton(is_pressed: boolean): void;
    /**
     * 端子に外から電圧をかける。`n` は `IN` の番号 (1〜4 = IN1〜4、5〜8 = OUT1〜4、
     * 10〜11 = OUT5〜6)。`level` を省くと、何もつないでいない状態に戻す。出力になって
     * いる端子では、出力のほうが勝つ。9 (本体のボタン) は `setButton` で扱う。
     */
    setInput(n: number, level?: boolean | null): void;
    /**
     * 1 フレーム進めて再描画する。`now_ms` は `performance.now()` を渡す。
     */
    tick(now_ms: number): void;
    /**
     * 鳴っている音の高さ (Hz)。鳴っていなければ 0。音を出すのはフロントエンドの役目で、
     * `tick` のたびにこの値を読んで矩形波を鳴らす。
     */
    toneHz(): number;
    /**
     * 文字列をタイプ入力する (キーボード入力と同等)。実行中は INKEY()/INPUT へ、
     * 停止中は REPL 行編集へ流れる。ASCII 以外の文字は無視する (グラフィック文字を
     * 流したいときは将来の bytes 版を使う想定)。
     */
    type(text: string): void;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_ichigocraterunner_free: (a: number, b: number) => void;
    readonly ichigocraterunner_break: (a: number) => void;
    readonly ichigocraterunner_exec: (a: number, b: number, c: number) => void;
    readonly ichigocraterunner_getScreenText: (a: number) => [number, number];
    readonly ichigocraterunner_getVar: (a: number, b: number, c: number) => number;
    readonly ichigocraterunner_is_kana: (a: number) => number;
    readonly ichigocraterunner_is_led: (a: number) => number;
    readonly ichigocraterunner_keyDown: (a: number, b: number) => void;
    readonly ichigocraterunner_keyUp: (a: number, b: number) => void;
    readonly ichigocraterunner_loadProgram: (a: number, b: number, c: number) => void;
    readonly ichigocraterunner_new: (a: any, b: number, c: number, d: number) => [number, number, number];
    readonly ichigocraterunner_onError: (a: number, b: number) => void;
    readonly ichigocraterunner_onPrint: (a: number, b: number) => void;
    readonly ichigocraterunner_on_key: (a: number, b: number, c: number, d: number, e: number, f: number, g: number) => void;
    readonly ichigocraterunner_output: (a: number, b: number) => number;
    readonly ichigocraterunner_peek: (a: number, b: number) => number;
    readonly ichigocraterunner_releaseKeys: (a: number) => void;
    readonly ichigocraterunner_reset: (a: number) => void;
    readonly ichigocraterunner_run: (a: number) => void;
    readonly ichigocraterunner_setButton: (a: number, b: number) => void;
    readonly ichigocraterunner_setInput: (a: number, b: number, c: number) => void;
    readonly ichigocraterunner_tick: (a: number, b: number) => void;
    readonly ichigocraterunner_toneHz: (a: number) => number;
    readonly ichigocraterunner_type: (a: number, b: number, c: number) => void;
    readonly wasm_bindgen__convert__closures_____invoke__h834e7ce78e6202b8: (a: number, b: number, c: any) => [number, number];
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_destroy_closure: (a: number, b: number) => void;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
