import { expect, test } from "@playwright/test";
import { IchigoCrateButton, IchigoCrateMemory } from "../src/types";
import { exec, getVar, mount, screenText, waitForScreen } from "./helpers";

const ID = "main";

test.beforeEach(async ({ page }) => {
  await mount(page, [{ id: ID, persist: false }]);
});

test("起動直後の画面にバナーと OK が出る", async ({ page }) => {
  const text = await screenText(page, ID);
  expect(text.split("\n").slice(0, 2)).toEqual(["IchigoCrate BASIC 1.0", "OK"]);
});

test("exec は即時文を同期実行し、変数を getVar で読める", async ({ page }) => {
  await exec(page, ID, "A=12:B=A*3");
  expect(await getVar(page, ID, "A")).toBe(12);
  // 名前は先頭 1 文字・大小無視。
  expect(await getVar(page, ID, "bee")).toBe(36);
  // A-Z 以外は 0。
  expect(await getVar(page, ID, "1")).toBe(0);
  expect(await getVar(page, ID, "")).toBe(0);
});

test("type はキーボード入力と同じく REPL 行編集へ流れる", async ({ page }) => {
  await page.evaluate((id) => window.fixture.handle(id).type("?5*5\n"), ID);
  await waitForScreen(page, ID, "25");
});

test("loadProgram と run で格納済みプログラムを実行する", async ({ page }) => {
  await page.evaluate(
    (id) => window.fixture.handle(id).loadProgram("10 A=7\r\n20 PRINT A*6\n\n30 END"),
    ID,
  );
  await page.evaluate((id) => window.fixture.handle(id).run(), ID);
  await waitForScreen(page, ID, "42");
  expect(await getVar(page, ID, "A")).toBe(7);
});

test("break は無限ループを中断し、その後は exec を再び受け付ける", async ({ page }) => {
  await page.evaluate((id) => {
    const h = window.fixture.handle(id);
    h.loadProgram("10 A=A+1\n20 GOTO 10");
    h.run();
  }, ID);
  await expect.poll(() => getVar(page, ID, "A")).toBeGreaterThan(0);

  // 実行中の exec は無視される。
  await exec(page, ID, "B=1");
  expect(await getVar(page, ID, "B")).toBe(0);

  await page.evaluate((id) => window.fixture.handle(id).break(), ID);
  // どちらの行を実行中に止まるかはタイミング次第。
  await expect.poll(() => screenText(page, ID)).toMatch(/Break in (10|20)\b/);
  await exec(page, ID, "B=1");
  expect(await getVar(page, ID, "B")).toBe(1);
});

test("keyDown/keyUp は BTN() の押下状態に反映される", async ({ page }) => {
  await page.evaluate(([id, left]) => window.fixture.handle(id).keyDown(left), [
    ID,
    IchigoCrateButton.Left,
  ] as const);
  await exec(page, ID, "A=BTN(28):B=BTN(-1)");
  expect(await getVar(page, ID, "A")).toBe(1);
  expect(await getVar(page, ID, "B")).toBe(1);

  await page.evaluate(([id, left]) => window.fixture.handle(id).keyUp(left), [
    ID,
    IchigoCrateButton.Left,
  ] as const);
  await exec(page, ID, "A=BTN(28)");
  expect(await getVar(page, ID, "A")).toBe(0);
});

test("setButton は BTN(0) に反映され、キーを離しても残る", async ({ page }) => {
  await page.evaluate((id) => window.fixture.handle(id).setButton(true), ID);
  await exec(page, ID, "A=BTN(0):B=BTN(-1)");
  expect(await getVar(page, ID, "A")).toBe(1);
  expect(await getVar(page, ID, "B")).toBe(0);

  await page.evaluate((id) => window.fixture.handle(id).setButton(false), ID);
  await exec(page, ID, "A=BTN(0)");
  expect(await getVar(page, ID, "A")).toBe(0);
});

test("setInput は IN() に反映され、値を省くと何もつないでいない状態に戻る", async ({ page }) => {
  const setInput = (n: number, level?: boolean) =>
    page.evaluate(([id, num, lv]) => window.fixture.handle(id).setInput(num, lv), [
      ID,
      n,
      level,
    ] as const);
  const in1 = async () => {
    await exec(page, ID, "A=IN(1)");
    return getVar(page, ID, "A");
  };
  // 何もつないでいない IN1 は、プルアップで 1 になる。
  expect(await in1()).toBe(1);
  await setInput(1, false);
  expect(await in1()).toBe(0);
  await setInput(1, true);
  expect(await in1()).toBe(1);
  await setInput(1, false);
  await setInput(1);
  expect(await in1()).toBe(1);
});

test("setInput は実行中のプログラムに届き、reset しても残る", async ({ page }) => {
  await page.evaluate((id) => {
    const h = window.fixture.handle(id);
    h.loadProgram("10 OUT 2,!IN(3):WAIT 1:GOTO 10");
    h.run();
  }, ID);
  const out2 = () => page.evaluate((id) => window.fixture.handle(id).output(2), ID);
  expect(await out2()).toBe(false);
  await page.evaluate((id) => window.fixture.handle(id).setInput(3, false), ID);
  await expect.poll(out2).toBe(true);

  await page.evaluate((id) => window.fixture.handle(id).reset(), ID);
  expect(await out2()).toBe(false);
  await exec(page, ID, "A=IN(3)");
  expect(await getVar(page, ID, "A")).toBe(0);
});

test("output は OUT の出力を返し、入力の端子と無い番号では undefined になる", async ({ page }) => {
  const outputs = () =>
    page.evaluate((id) => {
      const h = window.fixture.handle(id);
      // undefined は配列の中でも、そのままテスト側へ届く。
      return [1, 7, 8, 0, 12].map((port) => h.output(port));
    }, ID);
  expect(await outputs()).toEqual([false, false, undefined, undefined, undefined]);
  // 7 は LED、8 は IN1。IN1 も OUT で出力に変えられる。
  await exec(page, ID, "OUT 1,1:LED 1:OUT 8,1");
  expect(await outputs()).toEqual([true, true, true, undefined, undefined]);
  await exec(page, ID, "CLO");
  expect(await outputs()).toEqual([false, false, undefined, undefined, undefined]);
});

test("ボタンを押したまま reset すると、スロット 0 のプログラムを自動で実行する", async ({
  page,
}) => {
  await page.evaluate((id) => {
    const h = window.fixture.handle(id);
    h.loadProgram('10 PRINT "AUTO"');
    h.exec("SAVE 0");
    h.setButton(true);
    h.reset();
  }, ID);
  // 待っているあいだは、起動の表示も OK も出ない。
  expect((await screenText(page, ID)).trim()).toBe("");
  await waitForScreen(page, ID, "AUTO");
});

test("toneHz は BEEP が鳴っているあいだだけ 0 より大きい", async ({ page }) => {
  const toneHz = () => page.evaluate((id) => window.fixture.handle(id).toneHz(), ID);
  expect(await toneHz()).toBe(0);
  await exec(page, ID, "BEEP 10,30");
  expect(await toneHz()).toBeGreaterThan(0);
  await expect.poll(toneHz).toBe(0);
});

test("peek は VRAM などのメモリを読み、範囲外は 0 を返す", async ({ page }) => {
  await exec(page, ID, 'CLS:?"Z"');
  const [vram0, outOfRange] = await page.evaluate(
    ([id, vram]) => {
      const h = window.fixture.handle(id);
      return [h.peek(vram), h.peek(0x1180)];
    },
    [ID, IchigoCrateMemory.Vram] as const,
  );
  expect(vram0).toBe("Z".charCodeAt(0));
  expect(outOfRange).toBe(0);
});

test("isLed は LED 命令の状態を返す", async ({ page }) => {
  const isLed = () => page.evaluate((id) => window.fixture.handle(id).isLed(), ID);
  expect(await isLed()).toBe(false);
  await exec(page, ID, "LED 1");
  expect(await isLed()).toBe(true);
  await exec(page, ID, "LED 0");
  expect(await isLed()).toBe(false);
});

test("reset は変数・プログラム・LED を起動直後の状態へ戻す", async ({ page }) => {
  await page.evaluate((id) => window.fixture.handle(id).loadProgram("10 PRINT 1"), ID);
  await exec(page, ID, "A=5:LED 1");
  await page.evaluate((id) => window.fixture.handle(id).reset(), ID);

  expect(await getVar(page, ID, "A")).toBe(0);
  expect(await page.evaluate((id) => window.fixture.handle(id).isLed(), ID)).toBe(false);
  await exec(page, ID, "LIST");
  const text = await screenText(page, ID);
  expect(text).not.toContain("10 PRINT 1");
  expect(text.startsWith("IchigoCrate BASIC 1.0\nOK\n")).toBe(true);
});
