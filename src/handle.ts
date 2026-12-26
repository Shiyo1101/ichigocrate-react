import type { IchigoCrateRunner } from "./wasm/ichigocrate_web";
import type { IchigoCrateHandle } from "./types";

/**
 * IchigoCrateHandle 形の委譲先を返すゲッタから、実際に呼び出し可能な
 * IchigoCrateHandle を組み立てる。ゲッタが null を返す間は既定値 (no-op /
 * 0 / false 等) にフォールバックする。createHandle と useIchigoCrate の
 * フォワーディングハンドルはどちらもこの一箇所だけに依存するので、
 * IchigoCrateHandle の仕様が変わっても更新箇所は 1 つで済む。
 */
export function delegateHandle(getSource: () => IchigoCrateHandle | null): IchigoCrateHandle {
  return {
    type: (t) => getSource()?.type(t),
    exec: (l) => getSource()?.exec(l),
    loadProgram: (t) => getSource()?.loadProgram(t),
    run: () => getSource()?.run(),
    reset: () => getSource()?.reset(),
    keyDown: (c) => getSource()?.keyDown(c),
    keyUp: (c) => getSource()?.keyUp(c),
    setButton: (p) => getSource()?.setButton(p),
    setInput: (n, l) => getSource()?.setInput(n, l),
    output: (p) => getSource()?.output(p),
    break: () => getSource()?.break(),
    getScreenText: () => getSource()?.getScreenText() ?? "",
    getVar: (n) => getSource()?.getVar(n) ?? 0,
    peek: (a) => getSource()?.peek(a) ?? 0,
    isLed: () => getSource()?.isLed() ?? false,
    toneHz: () => getSource()?.toneHz() ?? 0,
    isKana: () => getSource()?.isKana() ?? false,
  };
}

/**
 * 動作中の wasm ランナーへ委譲する IchigoCrateHandle を作る。getRunner は
 * 呼び出しごとに最新ランナー (未生成なら null) を返すゲッタ。返すハンドルは
 * 毎回 getter 越しにランナーを引くので、ランナーを作り直しても同じハンドルを
 * 使い続けられる。snake_case の wasm 名 (is_led/is_kana) を camelCase へ正規化する
 * 唯一の場所であり、useImperativeHandle と onReady が共有する。
 */
export function createHandle(getRunner: () => IchigoCrateRunner | null): IchigoCrateHandle {
  return delegateHandle(() => {
    const runner = getRunner();
    if (!runner) return null;
    return {
      type: (t) => runner.type(t),
      exec: (l) => runner.exec(l),
      loadProgram: (t) => runner.loadProgram(t),
      run: () => runner.run(),
      reset: () => runner.reset(),
      keyDown: (c) => runner.keyDown(c),
      keyUp: (c) => runner.keyUp(c),
      setButton: (p) => runner.setButton(p),
      setInput: (n, l) => runner.setInput(n, l),
      output: (p) => runner.output(p),
      break: () => runner.break(),
      getScreenText: () => runner.getScreenText(),
      getVar: (n) => runner.getVar(n),
      peek: (a) => runner.peek(a),
      isLed: () => runner.is_led(),
      toneHz: () => runner.toneHz(),
      isKana: () => runner.is_kana(),
    };
  });
}
