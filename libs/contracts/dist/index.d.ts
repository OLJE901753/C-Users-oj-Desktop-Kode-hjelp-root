import { z } from "zod";
export declare const Project: z.ZodObject<{
    project_uid: z.ZodString;
    name: z.ZodString;
    client: z.ZodOptional<z.ZodString>;
    created_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    project_uid: string;
    created_at?: string | undefined;
    client?: string | undefined;
}, {
    name: string;
    project_uid: string;
    created_at?: string | undefined;
    client?: string | undefined;
}>;
export declare const MediaItem: z.ZodObject<{
    media_id: z.ZodString;
    project_uid: z.ZodString;
    work_type: z.ZodString;
    s3_path: z.ZodString;
    s3_thumb: z.ZodOptional<z.ZodString>;
    captured_by: z.ZodString;
    captured_at: z.ZodString;
}, "strip", z.ZodTypeAny, {
    media_id: string;
    project_uid: string;
    work_type: string;
    s3_path: string;
    captured_by: string;
    captured_at: string;
    s3_thumb?: string | undefined;
}, {
    media_id: string;
    project_uid: string;
    work_type: string;
    s3_path: string;
    captured_by: string;
    captured_at: string;
    s3_thumb?: string | undefined;
}>;
export declare const SpecChunk: z.ZodObject<{
    chunk_id: z.ZodString;
    project_uid: z.ZodString;
    section: z.ZodOptional<z.ZodString>;
    text: z.ZodString;
    embedding: z.ZodOptional<z.ZodArray<z.ZodNumber, "many">>;
    doc_uri: z.ZodOptional<z.ZodString>;
    page_no: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    project_uid: string;
    chunk_id: string;
    text: string;
    section?: string | undefined;
    embedding?: number[] | undefined;
    doc_uri?: string | undefined;
    page_no?: number | undefined;
}, {
    project_uid: string;
    chunk_id: string;
    text: string;
    section?: string | undefined;
    embedding?: number[] | undefined;
    doc_uri?: string | undefined;
    page_no?: number | undefined;
}>;
export type ProjectT = z.infer<typeof Project>;
export type MediaItemT = z.infer<typeof MediaItem>;
export type SpecChunkT = z.infer<typeof SpecChunk>;
export declare const VisionLabel: z.ZodObject<{
    label_id: z.ZodString;
    media_id: z.ZodString;
    model: z.ZodString;
    label: z.ZodString;
    confidence: z.ZodNumber;
    bbox: z.ZodOptional<z.ZodObject<{
        x: z.ZodNumber;
        y: z.ZodNumber;
        w: z.ZodNumber;
        h: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        x: number;
        y: number;
        w: number;
        h: number;
    }, {
        x: number;
        y: number;
        w: number;
        h: number;
    }>>;
    created_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    media_id: string;
    label_id: string;
    model: string;
    label: string;
    confidence: number;
    bbox?: {
        x: number;
        y: number;
        w: number;
        h: number;
    } | undefined;
    created_at?: string | undefined;
}, {
    media_id: string;
    label_id: string;
    model: string;
    label: string;
    confidence: number;
    bbox?: {
        x: number;
        y: number;
        w: number;
        h: number;
    } | undefined;
    created_at?: string | undefined;
}>;
export type VisionLabelT = z.infer<typeof VisionLabel>;
export declare const BestPractice: z.ZodObject<{
    bp_id: z.ZodString;
    project_uid: z.ZodString;
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    created_at: z.ZodString;
}, "strip", z.ZodTypeAny, {
    project_uid: string;
    created_at: string;
    bp_id: string;
    title: string;
    description?: string | undefined;
    tags?: string[] | undefined;
}, {
    project_uid: string;
    created_at: string;
    bp_id: string;
    title: string;
    description?: string | undefined;
    tags?: string[] | undefined;
}>;
export type BestPracticeT = z.infer<typeof BestPractice>;
export declare const QuizAnswer: z.ZodObject<{
    question_id: z.ZodString;
    choice_id: z.ZodOptional<z.ZodString>;
    correct: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    question_id: string;
    choice_id?: string | undefined;
    correct?: boolean | undefined;
}, {
    question_id: string;
    choice_id?: string | undefined;
    correct?: boolean | undefined;
}>;
export type QuizAnswerT = z.infer<typeof QuizAnswer>;
export declare const QuizAttempt: z.ZodObject<{
    attempt_id: z.ZodString;
    user_id: z.ZodString;
    quiz_id: z.ZodString;
    answers: z.ZodDefault<z.ZodArray<z.ZodObject<{
        question_id: z.ZodString;
        choice_id: z.ZodOptional<z.ZodString>;
        correct: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        question_id: string;
        choice_id?: string | undefined;
        correct?: boolean | undefined;
    }, {
        question_id: string;
        choice_id?: string | undefined;
        correct?: boolean | undefined;
    }>, "many">>;
    score: z.ZodNumber;
    started_at: z.ZodString;
    completed_at: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    attempt_id: string;
    user_id: string;
    quiz_id: string;
    answers: {
        question_id: string;
        choice_id?: string | undefined;
        correct?: boolean | undefined;
    }[];
    score: number;
    started_at: string;
    completed_at?: string | undefined;
}, {
    attempt_id: string;
    user_id: string;
    quiz_id: string;
    score: number;
    started_at: string;
    answers?: {
        question_id: string;
        choice_id?: string | undefined;
        correct?: boolean | undefined;
    }[] | undefined;
    completed_at?: string | undefined;
}>;
export type QuizAttemptT = z.infer<typeof QuizAttempt>;
export declare const TrainingReport: z.ZodObject<{
    report_id: z.ZodString;
    user_id: z.ZodString;
    project_uid: z.ZodOptional<z.ZodString>;
    summary: z.ZodString;
    score: z.ZodOptional<z.ZodNumber>;
    created_at: z.ZodString;
    attachments: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    created_at: string;
    user_id: string;
    report_id: string;
    summary: string;
    project_uid?: string | undefined;
    score?: number | undefined;
    attachments?: string[] | undefined;
}, {
    created_at: string;
    user_id: string;
    report_id: string;
    summary: string;
    project_uid?: string | undefined;
    score?: number | undefined;
    attachments?: string[] | undefined;
}>;
export type TrainingReportT = z.infer<typeof TrainingReport>;
export declare const WorkEvent: z.ZodObject<{
    event_id: z.ZodString;
    project_uid: z.ZodString;
    type: z.ZodString;
    occurred_at: z.ZodString;
    actor: z.ZodOptional<z.ZodString>;
    payload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    project_uid: string;
    type: string;
    event_id: string;
    occurred_at: string;
    actor?: string | undefined;
    payload?: Record<string, any> | undefined;
}, {
    project_uid: string;
    type: string;
    event_id: string;
    occurred_at: string;
    actor?: string | undefined;
    payload?: Record<string, any> | undefined;
}>;
export type WorkEventT = z.infer<typeof WorkEvent>;
export declare const CostEvent: z.ZodObject<{
    cost_id: z.ZodString;
    project_uid: z.ZodString;
    amount: z.ZodNumber;
    currency: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    occurred_at: z.ZodString;
    source: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    project_uid: string;
    occurred_at: string;
    cost_id: string;
    amount: number;
    currency: string;
    description?: string | undefined;
    source?: string | undefined;
}, {
    project_uid: string;
    occurred_at: string;
    cost_id: string;
    amount: number;
    currency: string;
    description?: string | undefined;
    source?: string | undefined;
}>;
export type CostEventT = z.infer<typeof CostEvent>;
export declare const CommsMessage: z.ZodObject<{
    message_id: z.ZodString;
    project_uid: z.ZodString;
    channel: z.ZodDefault<z.ZodEnum<["sms", "email", "chat", "push", "other"]>>;
    from: z.ZodString;
    to: z.ZodString;
    body: z.ZodString;
    sent_at: z.ZodString;
    metadata: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    project_uid: string;
    message_id: string;
    channel: "push" | "sms" | "email" | "chat" | "other";
    from: string;
    to: string;
    body: string;
    sent_at: string;
    metadata?: Record<string, any> | undefined;
}, {
    project_uid: string;
    message_id: string;
    from: string;
    to: string;
    body: string;
    sent_at: string;
    channel?: "push" | "sms" | "email" | "chat" | "other" | undefined;
    metadata?: Record<string, any> | undefined;
}>;
export type CommsMessageT = z.infer<typeof CommsMessage>;
export declare const AuditEvent: z.ZodObject<{
    event_id: z.ZodString;
    actor: z.ZodOptional<z.ZodString>;
    action: z.ZodString;
    target: z.ZodOptional<z.ZodString>;
    service: z.ZodOptional<z.ZodString>;
    at: z.ZodString;
    meta: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    at: string;
    event_id: string;
    action: string;
    target?: string | undefined;
    actor?: string | undefined;
    service?: string | undefined;
    meta?: Record<string, any> | undefined;
}, {
    at: string;
    event_id: string;
    action: string;
    target?: string | undefined;
    actor?: string | undefined;
    service?: string | undefined;
    meta?: Record<string, any> | undefined;
}>;
export type AuditEventT = z.infer<typeof AuditEvent>;
export { getContractsOpenApi } from "./openapi";
