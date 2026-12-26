---
"ichigocrate-react": minor
---

端子の入出力の命令 `OUT` / `IN` / `CLO` が動くようにした (これまでは Syntax error)。ハンドルに、端子へスイッチなどをつなぐ `setInput(n, level)` と、端子の出力を読む `output(port)` を追加した。
