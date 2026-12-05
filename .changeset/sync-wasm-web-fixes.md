---
"ichigocrate-react": patch
---

wasm を更新した。描画の間隔がぶれても `WAIT` が遅れなくなり (60 回/秒を保つ)、`onPrint` が `CLS` のあとの出力を取りこぼさなくなった。あわせて `onPrint` に届く打った行は、1 文字ずつではなく Enter で確定した行として届くようになった。
