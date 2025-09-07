import fs from "node:fs";

type FlagKey = "canary_vision_on" | "pushback_to_visma_enabled" | "quiz_challenge_mode" | "ingest_untagged_comms";
type Flags = Record<FlagKey, boolean>;

const DEFAULT_FLAGS: Flags = {
  canary_vision_on: false,
  pushback_to_visma_enabled: false,
  quiz_challenge_mode: false,
  ingest_untagged_comms: true,
};

function parseBool(v: unknown): boolean | undefined {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return ["1", "true", "on", "yes"].includes(v.toLowerCase());
  return undefined;
}

function loadFileFlags(): Partial<Flags> {
  const file = process.env.FLAGS_FILE || "ops/flags.json";
  try {
    const raw = fs.readFileSync(file, "utf8");
    const json = JSON.parse(raw);
    return Object.fromEntries(Object.entries(json).filter(([k]) => (k in DEFAULT_FLAGS))) as Partial<Flags>;
  } catch {
    return {};
  }
}

export function getFlags(): Flags {
  const fileFlags = loadFileFlags();
  const envFlags: Partial<Flags> = {
    canary_vision_on: parseBool(process.env.CANARY_VISION_ON),
    pushback_to_visma_enabled: parseBool(process.env.PUSHBACK_TO_VISMA_ENABLED),
    quiz_challenge_mode: parseBool(process.env.QUIZ_CHALLENGE_MODE),
    ingest_untagged_comms: parseBool(process.env.INGEST_UNTAGGED_COMMS),
  } as Partial<Flags>;
  return { ...DEFAULT_FLAGS, ...fileFlags, ...Object.fromEntries(Object.entries(envFlags).filter(([,v]) => v !== undefined)) } as Flags;
}

export function isFlagEnabled(key: FlagKey): boolean {
  return getFlags()[key];
}


