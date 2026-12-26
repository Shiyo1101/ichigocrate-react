# ichigocrate-react

## 0.5.0

### Minor Changes

- a619f30: 端子の入出力の命令 `OUT` / `IN` / `CLO` が動くようにした (これまでは Syntax error)。ハンドルに、端子へスイッチなどをつなぐ `setInput(n, level)` と、端子の出力を読む `output(port)` を追加した。

## 0.4.0

### Minor Changes

- 01c25cd: ハンドルに `setButton(pressed)` と `toneHz()` を足す。`setButton` は本体のボタンを押す / 離す (`BTN(0)` で読める。押したまま `reset()` すると、2 秒後にスロット 0 のプログラムを自動で実行する)。`toneHz` は、BEEP / PLAY で鳴っている音の高さを返す (無音なら 0)。

## 0.3.0

### Minor Changes

- a6d9b1c: wasm を更新した。描画の間隔がぶれても `WAIT` が遅れなくなり (60 回/秒を保つ)、`onPrint` が `CLS` のあとの出力を取りこぼさなくなった。あわせて `onPrint` に届く打った行は、1 文字ずつではなく Enter で確定した行として届くようになった。

### Patch Changes

- a49373f: キーを押したまま canvas やウィンドウのフォーカスが外れたとき、タブが裏に回ったときに、押しているキーを離すようにした。これまでは keyup が届かず、`BTN()` が押しっぱなしのままになっていた。

## 0.2.1

### Patch Changes

- 1896d7b: wasm の初期化関数へ引数をオブジェクト形式で渡し、wasm-bindgen の非推奨 API の警告がコンソールに出ないようにした。

## 0.2.0

### Minor Changes

- 9384a5b: canvas へ `aria-label` / `aria-describedby` / `id` などの HTML 属性を渡せるようにし、`aria-label` の既定値 (`"IchigoCrate"`) を設定した。
- 6481fa5: Tab キーを捕捉せずブラウザのフォーカス移動に使う `captureTab` オプションを追加した (既定は従来どおり捕捉する)。
