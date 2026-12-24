import { expect, it } from "bun:test";
import { join } from "node:path";

it("engine code emits custom events only through emitLorcanaDomainEvent", () => {
  const check = Bun.spawnSync(["bun", "run", "src/i18n/check-custom-event-usage.ts"], {
    cwd: join(import.meta.dir, "../.."),
    stdout: "pipe",
    stderr: "pipe",
  });

  expect(check.stderr.toString()).toBe("");
  expect(check.exitCode).toBe(0);
});
