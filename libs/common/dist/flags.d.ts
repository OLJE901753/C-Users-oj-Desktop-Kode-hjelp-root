type FlagKey = "canary_vision_on" | "pushback_to_visma_enabled" | "quiz_challenge_mode" | "ingest_untagged_comms";
type Flags = Record<FlagKey, boolean>;
export declare function getFlags(): Flags;
export declare function isFlagEnabled(key: FlagKey): boolean;
export {};
