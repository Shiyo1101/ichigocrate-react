---
"ichigocrate-react": minor
---

ハンドルに `setButton(pressed)` と `toneHz()` を足す。`setButton` は本体のボタンを押す / 離す (`BTN(0)` で読める。押したまま `reset()` すると、2 秒後にスロット 0 のプログラムを自動で実行する)。`toneHz` は、BEEP / PLAY で鳴っている音の高さを返す (無音なら 0)。
