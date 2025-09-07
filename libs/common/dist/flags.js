import fs from "node:fs";
const DEFAULT_FLAGS = {
    canary_vision_on: false,
    pushback_to_visma_enabled: false,
    quiz_challenge_mode: false,
    ingest_untagged_comms: true,
};
function parseBool(v) {
    if (typeof v === "boolean")
        return v;
    if (typeof v === "string")
        return ["1", "true", "on", "yes"].includes(v.toLowerCase());
    return undefined;
}
function loadFileFlags() {
    const file = process.env.FLAGS_FILE || "ops/flags.json";
    try {
        const raw = fs.readFileSync(file, "utf8");
        const json = JSON.parse(raw);
        return Object.fromEntries(Object.entries(json).filter(([k]) => (k in DEFAULT_FLAGS)));
    }
    catch {
        return {};
    }
}
export function getFlags() {
    const fileFlags = loadFileFlags();
    const envFlags = {
        canary_vision_on: parseBool(process.env.CANARY_VISION_ON),
        pushback_to_visma_enabled: parseBool(process.env.PUSHBACK_TO_VISMA_ENABLED),
        quiz_challenge_mode: parseBool(process.env.QUIZ_CHALLENGE_MODE),
        ingest_untagged_comms: parseBool(process.env.INGEST_UNTAGGED_COMMS),
    };
    return { ...DEFAULT_FLAGS, ...fileFlags, ...Object.fromEntries(Object.entries(envFlags).filter(([, v]) => v !== undefined)) };
}
export function isFlagEnabled(key) {
    return getFlags()[key];
}
