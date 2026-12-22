import { expect, test } from "@playwright/test";
import pricing from "../../src-tauri/src/usage/model_pricing_snapshot.json" with { type: "json" };

test("Installed applies only to Claude chat launches", async ({ page }) => {
  await page.goto("/tests/design-preview/?agents=installed");
  await page.evaluate(async () => {
    const { useUIStore } = await import("/src/stores/useUIStore.ts");
    useUIStore.getState().toggleSettings();
  });
  await page.getByRole("button", { name: "Workspace", exact: true }).click();
  const source = page.getByRole("group", { name: "Claude Code for chat" });
  await expect(source.getByText("Bundled")).toHaveAttribute("aria-pressed", "true");
  await source.getByText("Installed").click();
  const calls = await page.evaluate(async () => {
    const { chatAdapterCommand } = await import("/src/lib/acp/adapters.ts");
    const { CODING_ASSISTANTS } = await import("/src/components/sidebar/constants.ts");
    const base = window.__TAURI_INTERNALS__.invoke;
    const launches: string[] = [];
    window.__TAURI_INTERNALS__.invoke = async (cmd, args, ...rest) => {
      if (cmd === "get_managed_acp_adapter" && args.useLocalClaude) launches.push(args.adapter);
      return base(cmd, args, ...rest);
    };
    for (const id of ["claude", "codex"]) {
      await chatAdapterCommand(CODING_ASSISTANTS.find(agent => agent.id === id)!.acp!);
    }
    return launches;
  });
  expect(calls).toEqual(["claude"]);
});

test("the terminal picker finds Opus by display name and passes its full model ID", async ({ page }) => {
  await page.goto("/tests/design-preview/?agents=installed");
  const models = pricing.filter(row => row.provider === "anthropic").map(row => row.modelPattern);
  await page.evaluate(async (models) => {
    const base = window.__TAURI_INTERNALS__.invoke;
    window.__TAURI_INTERNALS__.invoke = async (cmd, args, ...rest) => {
      if (cmd === "get_models_for_provider" && args.provider === "claude") return models;
      return base(cmd, args, ...rest);
    };
  }, models);
  await page.getByRole("button", { name: "Claude Code", exact: true }).click();
  await page.getByRole("button", { name: "Terminal", exact: true }).click();
  await page.getByRole("button", { name: "Model", exact: true }).click();
  await page.getByRole("listbox").getByRole("textbox").fill("Opus 5.6");
  await page.getByRole("option", { name: "Opus 5.6" }).click();
  await page.getByRole("button", { name: "Start Claude Code" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(document.documentElement.dataset.previewLastSession ?? "{}").args)).toEqual(expect.arrayContaining(["--model", "claude-opus-5-6"]));
});

test("the Claude adapter can be updated on demand and retried after a failure", async ({ page }) => {
  await page.goto("/tests/design-preview/?agents=installed");
  await page.evaluate(async () => {
    const { useUIStore } = await import("/src/stores/useUIStore.ts");
    const base = window.__TAURI_INTERNALS__.invoke;
    let fail = true;
    window.__TAURI_INTERNALS__.invoke = async (cmd, args, ...rest) => {
      if (cmd !== "update_claude_adapter") return base(cmd, args, ...rest);
      if (fail) {
        fail = false;
        throw new Error("npm unavailable");
      }
      return "0.119.2";
    };
    useUIStore.getState().toggleSettings();
  });
  await page.getByRole("button", { name: "Workspace", exact: true }).click();
  const update = page.getByRole("button", { name: "Update Claude adapter" });
  await update.click();
  await expect(page.getByText("npm unavailable")).toBeVisible();
  await update.click();
  await expect(page.getByText("Claude adapter 0.119.2 is ready")).toBeVisible();
  await expect(update).toBeEnabled();
});
