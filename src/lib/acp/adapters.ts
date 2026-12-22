import { checkCommandExists, getManagedAcpAdapter } from "../tauri";
import type { AcpAdapter } from "../types";
import { useProjectSettingsStore } from "../../stores/useProjectSettingsStore";

export async function chatAdapterAvailable(adapter: AcpAdapter): Promise<boolean> {
  try {
    return adapter.managed ? Boolean(await getManagedAcpAdapter(adapter.managed)) : await checkCommandExists(adapter.command);
  } catch { return false; }
}

export async function chatAdapterCommand(adapter: AcpAdapter) {
  if (!adapter.managed) return { command: adapter.command, args: adapter.args };
  const useLocalClaude = adapter.managed === "claude" && useProjectSettingsStore.getState().settings.useLocalClaude;
  const runtime = await getManagedAcpAdapter(adapter.managed, useLocalClaude);
  if (!runtime) throw new Error("Set up chat for this agent from a new tab first.");
  return runtime;
}
