import { zodToJsonSchema } from "zod-to-json-schema";
import { MediaItem, VisionLabel, BestPractice, QuizAttempt, TrainingReport, SpecChunk, WorkEvent, CostEvent, CommsMessage, AuditEvent } from ".";
export function getContractsOpenApi() {
    const components = {
        schemas: {
            MediaItem: zodToJsonSchema(MediaItem, "MediaItem"),
            VisionLabel: zodToJsonSchema(VisionLabel, "VisionLabel"),
            BestPractice: zodToJsonSchema(BestPractice, "BestPractice"),
            QuizAttempt: zodToJsonSchema(QuizAttempt, "QuizAttempt"),
            TrainingReport: zodToJsonSchema(TrainingReport, "TrainingReport"),
            SpecChunk: zodToJsonSchema(SpecChunk, "SpecChunk"),
            WorkEvent: zodToJsonSchema(WorkEvent, "WorkEvent"),
            CostEvent: zodToJsonSchema(CostEvent, "CostEvent"),
            CommsMessage: zodToJsonSchema(CommsMessage, "CommsMessage"),
            AuditEvent: zodToJsonSchema(AuditEvent, "AuditEvent"),
        },
    };
    return { openapi: "3.1.0", info: { title: "Contracts", version: "0.0.1" }, components };
}
