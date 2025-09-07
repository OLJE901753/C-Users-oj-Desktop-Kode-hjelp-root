import { z } from "zod";

export const Project = z.object({ project_uid: z.string(), name: z.string(), client: z.string().optional(), created_at: z.string().optional() });
export const MediaItem = z.object({ media_id: z.string(), project_uid: z.string(), work_type: z.string(), s3_path: z.string(), s3_thumb: z.string().optional(), captured_by: z.string(), captured_at: z.string() });
export const SpecChunk = z.object({ chunk_id: z.string(), project_uid: z.string(), section: z.string().optional(), text: z.string(), embedding: z.array(z.number()).optional(), doc_uri: z.string().optional(), page_no: z.number().optional() });
export type ProjectT = z.infer<typeof Project>;
export type MediaItemT = z.infer<typeof MediaItem>;
export type SpecChunkT = z.infer<typeof SpecChunk>;


// Vision label produced by ML models working on media
export const VisionLabel = z.object({
  label_id: z.string(),
  media_id: z.string(),
  model: z.string(),
  label: z.string(),
  confidence: z.number().min(0).max(1),
  bbox: z
    .object({ x: z.number(), y: z.number(), w: z.number(), h: z.number() })
    .optional(),
  created_at: z.string().optional(),
});
export type VisionLabelT = z.infer<typeof VisionLabel>;

// Curated best practices shared across projects
export const BestPractice = z.object({
  bp_id: z.string(),
  project_uid: z.string(),
  title: z.string(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  created_at: z.string(),
});
export type BestPracticeT = z.infer<typeof BestPractice>;

// Quiz attempt for training
export const QuizAnswer = z.object({
  question_id: z.string(),
  choice_id: z.string().optional(),
  correct: z.boolean().optional(),
});
export type QuizAnswerT = z.infer<typeof QuizAnswer>;

export const QuizAttempt = z.object({
  attempt_id: z.string(),
  user_id: z.string(),
  quiz_id: z.string(),
  answers: z.array(QuizAnswer).default([]),
  score: z.number().min(0).max(100),
  started_at: z.string(),
  completed_at: z.string().optional(),
});
export type QuizAttemptT = z.infer<typeof QuizAttempt>;

// Training report roll-ups
export const TrainingReport = z.object({
  report_id: z.string(),
  user_id: z.string(),
  project_uid: z.string().optional(),
  summary: z.string(),
  score: z.number().min(0).max(100).optional(),
  created_at: z.string(),
  attachments: z.array(z.string()).optional(),
});
export type TrainingReportT = z.infer<typeof TrainingReport>;

// Operational work event timeline
export const WorkEvent = z.object({
  event_id: z.string(),
  project_uid: z.string(),
  type: z.string(),
  occurred_at: z.string(),
  actor: z.string().optional(),
  payload: z.record(z.string(), z.any()).optional(),
});
export type WorkEventT = z.infer<typeof WorkEvent>;

// Cost accounting events
export const CostEvent = z.object({
  cost_id: z.string(),
  project_uid: z.string(),
  amount: z.number(),
  currency: z.string().length(3),
  description: z.string().optional(),
  occurred_at: z.string(),
  source: z.string().optional(),
});
export type CostEventT = z.infer<typeof CostEvent>;

// Communications between actors
export const CommsMessage = z.object({
  message_id: z.string(),
  project_uid: z.string(),
  channel: z.enum(["sms", "email", "chat", "push", "other"]).default("other"),
  from: z.string(),
  to: z.string(),
  body: z.string(),
  sent_at: z.string(),
  metadata: z.record(z.string(), z.any()).optional(),
});
export type CommsMessageT = z.infer<typeof CommsMessage>;

// Audit events emitted by services
export const AuditEvent = z.object({
  event_id: z.string(),
  actor: z.string().optional(),
  action: z.string(),
  target: z.string().optional(),
  service: z.string().optional(),
  at: z.string(),
  meta: z.record(z.string(), z.any()).optional(),
});
export type AuditEventT = z.infer<typeof AuditEvent>;

export { getContractsOpenApi } from "./openapi";

