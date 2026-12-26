# ichigocrate-react

IchigoJam BASIC を React コンポーネント `<IchigoCrate />` として提供するライブラリ。Rust 実装のインタプリタ ([ichigocrate](https://github.com/Shiyo1101/ichigocrate)) を WebAssembly 化し、`<canvas>` 1 枚に描画する (wasm ~160KB)。

## インストール

```bash
pnpm add ichigocrate-react
```

`react` / `react-dom` (>=18) は peer dependency。ESM 形式で wasm は base64 同梱のため、バンドラを問わず動作する。SSR/RSC ではブラウザ API を使うため client component (`"use client"`) として読み込むこと。

## 使い方

```tsx
import { IchigoCrate, useIchigoCrate } from "ichigocrate-react";

export function App() {
  const { ref, ij } = useIchigoCrate();
  return (
    <>
      <IchigoCrate
        ref={ref}
        defaultProgram={`10 PRINT "HELLO"\n20 GOTO 10`}
        autoRun
        storagePrefix="demo"
        onPrint={(chunk) => console.log(chunk)}
        onError={(e) => console.warn(`error ${e.code}: ${e.message}`)}
      />
      <button onClick={() => ij.exec("PRINT 1+2")}>exec</button>
    </>
  );
}
```

canvas をクリックしてフォーカスすればキーボードで直接操作できる (`PRINT "HI"` → Enter、`F5` で RUN、`ESC` で中断)。
キーを押したまま canvas やウィンドウのフォーカスが外れたとき、タブが裏に回ったときは、押しているキーを離した扱いにする (`BTN()` が押しっぱなしにならない)。

既定では canvas にフォーカスがある間 Tab キーも IchigoCrate の入力として捕捉する。ブログや
ドキュメントに埋め込む場合は `captureTab={false}` を指定すると、Tab でフォーカスを外へ移せる
(キーボードだけで操作する利用者が canvas から抜け出せなくなるのを防ぐ)。

## Props

| prop                  | 型                               | 既定            | 説明                                                       |
| --------------------- | -------------------------------- | --------------- | ---------------------------------------------------------- |
| `defaultProgram`      | `string`                         | —               | 起動時に投入するプログラム (マウント時に一度だけ適用)      |
| `autoRun`             | `boolean`                        | false           | `defaultProgram` 投入後に自動 RUN するか (マウント時のみ)  |
| `onPrint`             | `(chunk: string) => void`        | —               | 画面出力の購読 (打った行は Enter で確定した時点で届く)     |
| `onError`             | `(e: IchigoCrateError) => void`  | —               | 実行時エラーの購読 (`{ code, message }`。ESC=Break は除く) |
| `onReady`             | `(h: IchigoCrateHandle) => void` | —               | 外部制御可能になった通知。ハンドルを直接受け取る           |
| `storagePrefix`       | `string`                         | `""`            | SAVE/LOAD スロットを分離する localStorage キー接頭辞       |
| `persist`             | `boolean`                        | true            | false でスロットを永続化しない揮発モード                   |
| `wasmUrl`             | `string`                         | —               | wasm の取得 URL (未指定なら同梱 base64 インライン版を使う) |
| `scale`               | `number`                         | 3               | ピクセル拡大率 (論理 256×192 を CSS で何倍に表示するか)    |
| `className` / `style` | —                                | —               | canvas へ渡すスタイル                                      |
| `captureTab`          | `boolean`                        | true            | false で Tab を捕捉せずフォーカス移動に使う (埋め込み向け) |
| `aria-label`          | `string`                         | `"IchigoCrate"` | canvas のアクセシブルな名前                                |
| その他の canvas 属性  | —                                | —               | `aria-describedby` / `id` / `title` などをそのまま渡す     |

## ハンドル (`IchigoCrateHandle`)

動作中の IchigoCrate を JS/TS で外部制御する。取得手段は 3 通り:

- **`useIchigoCrate()`** — 単一インスタンス向け。`{ ref, ij }` を返し `ij` を `.current` 無しで叩ける。
- **生 `ref`** — `useRef<IchigoCrateHandle>(null)` を渡し `ref.current?.*` で叩く。動的な数のインスタンスにも使える。
- **`onReady(handle)`** — 制御可能になった瞬間にハンドルを直接受け取る (下記「複数インスタンス」参照)。

```ts
import { IchigoCrateButton, IchigoCrateMemory } from "ichigocrate-react";

ij.type("LIST\n"); // キーボード入力と同等
ij.exec("PRINT 1+2"); // REPL 1 行を直接実行 (停止中のみ)
ij.loadProgram("10 PRINT 1\n20 GOTO 10");
ij.run(); // RUN
ij.break(); // ESC で中断
ij.keyDown(IchigoCrateButton.Left); // BTN()/INKEY() 用 物理キー
ij.keyUp(IchigoCrateButton.Left);
ij.setButton(true); // 本体のボタンを押す (BTN(0) が 1)。false で離す
ij.setInput(1, false); // 端子 IN1 を GND につなぐ (IN(1) が 0)。true で 1、値を省くと外す
ij.output(1); // 端子 OUT1 の出力 (true / false)。入力になっていれば undefined
ij.getScreenText(); // 画面スナップショット
ij.getVar("A"); // 変数 A-Z
ij.peek(IchigoCrateMemory.Vram); // メモリ
ij.reset();
ij.isLed(); // LED 点灯状態
ij.toneHz(); // 鳴っている音の高さ (Hz、無音なら 0)
ij.isKana(); // カナ入力モードか
```

`keyDown`/`keyUp` には名前付き定数 `IchigoCrateButton` (`Left`/`Right`/`Up`/`Down`/`Space`/`X`) を渡せる。それ以外の英数字は ASCII コード (例: `"A".charCodeAt(0)`) をそのまま渡す。

`setButton(true)` のまま `reset()` すると、実機でボタンを押しながら電源を入れたときと同じく、2 秒後にスロット 0 のプログラムを自動で実行する (その間に ESC を押すと取り消し)。

`setInput` と `output` で、端子 (`OUT` / `IN`) に画面上のスイッチや LED をつなげる。同じ端子でも番号が違い、`setInput` は `IN` の番号、`output` は `OUT` の番号を使う。

| 端子         | `setInput` (`IN` の番号)  | `output` (`OUT` の番号) |
| ------------ | ------------------------- | ----------------------- |
| IN1〜4       | 1〜4                      | 8〜11                   |
| OUT1〜4      | 5〜8                      | 1〜4                    |
| OUT5〜6      | 10〜11                    | 5〜6                    |
| LED          | なし                      | 7                       |
| 本体のボタン | なし (`setButton` を使う) | なし                    |

IN1〜4 は、何もつないでいなければ 1 になる。つないだものは `reset()` しても残る。出力の変化は通知されないので、`requestAnimationFrame` などで `output()` を読む。

コンポーネントは音を出さない。BEEP / PLAY を鳴らすときは、`requestAnimationFrame` などで `toneHz()` を読み、Web Audio の矩形波の周波数に渡す。

`peek` には生の 16 進数の代わりに `IchigoCrateMemory` (`RomFont`/`Pcg`/`Var`/`Vram`/`List`/`Keybuf`/`Linebuf`/`I2cbuf`) を渡せる。有効アドレス空間は `#000`-`#117F` で、範囲外・不正な値でも例外を投げず `0` を返す (実機の PEEK と同じ挙動)。返ってきた `0` が実データか既定値かを区別したい場合は、事前に `isValidAddress(addr)` で判定する。

## 複数インスタンス

wasm の instantiate はページで一度きり、各 `<IchigoCrate />` はランナーのみ生成するので 1 ページに複数貼れる。`storagePrefix` を変えれば SAVE/LOAD スロットもインスタンスごとに分離される。

- **静的に少数** — `useIchigoCrate()` を必要な数だけ呼ぶ。
- **動的リスト** (`items.map(...)`) — フックをループ内で呼べないので、`onReady` でハンドルを Map へ集約する。

```tsx
import { useRef } from "react";
import { IchigoCrate, IchigoCrateButton, type IchigoCrateHandle } from "ichigocrate-react";

function Grid({ items }: { items: { id: string }[] }) {
  const handles = useRef(new Map<string, IchigoCrateHandle>());
  return (
    <>
      {items.map((it) => (
        <IchigoCrate key={it.id} onReady={(h) => handles.current.set(it.id, h)} />
      ))}
      <button onClick={() => handles.current.get("enemy-3")?.keyDown(IchigoCrateButton.Left)}>
        move
      </button>
    </>
  );
}
```

## 開発 (Vite + pnpm)

```bash
pnpm install        # 依存をインストール
pnpm dev            # dev playground を HMR で起動
pnpm build          # dist へライブラリを出力 (Vite library mode + vite-plugin-dts)
pnpm preview        # build 成果物をローカル配信
pnpm typecheck      # tsc --noEmit
pnpm test:e2e       # Playwright で E2E テスト (初回は pnpm exec playwright install chromium)
```

## wasm の更新

同梱の wasm (`src/wasm/`) は Rust 側 ([ichigocrate](https://github.com/Shiyo1101/ichigocrate)) のビルド成果物。`ichigocrate` の `web/` または `core/` が更新されると、`.github/workflows/sync-wasm.yml` が自動的に wasm を再ビルドして `src/wasm/` を同期し、差分があれば PR (`auto/sync-wasm` ブランチ) を作成する。手動で同期する必要はない。

## リリース

`main` に changeset (`.changeset/*.md`) が入ると、`.github/workflows/release.yml` が「Version Packages」PR を作る。その PR をマージすると、npm への公開と、タグ (`v<版>`)・GitHub Release の作成が行われる。npm への公開はこの流れでしか起きないので、タグや GitHub Release を手で作らない。

## GitHub App の設定

「Version Packages」PR と wasm の同期 PR は、GitHub App のトークンで作る。`GITHUB_TOKEN` で作った PR では CI が承認待ちになり、自動で回らないため。

1. GitHub App を作る (Settings → Developer settings → GitHub Apps)。Webhook は不要 (Active を外す)。Repository permissions は次の 2 つを Read and write にする
   - Contents
   - Pull requests
2. App をこのリポジトリにインストールする
3. App の Client ID をリポジトリの変数 `BOT_APP_CLIENT_ID` に、秘密鍵 (.pem の中身) をシークレット `BOT_APP_PRIVATE_KEY` に入れる

## 商標

- IchigoJamは、株式会社jig.jpの登録商標です (IchigoJam is a registered trademark of jig.jp co., ltd.)
