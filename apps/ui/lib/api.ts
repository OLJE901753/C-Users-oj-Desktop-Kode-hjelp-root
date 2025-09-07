"use client";
import axios from 'axios';
import { z } from 'zod';
import { MediaItem } from '@contracts';
import { useSession } from './auth';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function useApi() {
  const { token } = useSession();
  const instance = axios.create({ baseURL });
  instance.interceptors.request.use((config) => {
    if (token) config.headers = { ...config.headers, Authorization: `Bearer ${token}` };
    return config;
  });
  return instance;
}

const QuizNextSchema = z.object({ media_id: z.string(), s3_path: z.string(), difficulty: z.number() });
const QuizAnswerSchema = z.object({ correct: z.boolean().nullable(), explanation: z.string(), score: z.number(), difficulty: z.number(), latency_ms: z.number() });

export function useApiHelpers() {
  const api = useApi();

  return {
    async uploadMedia(file: File, params: { project_uid: string; work_type: string; procedure_id?: string; team_id?: string }) {
      const form = new FormData();
      form.append('file', file);
      Object.entries(params).forEach(([k, v]) => v != null && form.append(k, String(v)));
      const { data } = await api.post('/media/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      return MediaItem.parse(data);
    },
    async getQuizNext(work_type?: string) {
      const { data } = await api.get('/quiz/next', { params: { work_type } });
      return QuizNextSchema.parse(data);
    },
    async postQuizAnswer(body: { media_id: string; selected_label: string }) {
      const { data } = await api.post('/quiz/answer', body);
      return QuizAnswerSchema.parse(data);
    },
    async searchSpecs(vec: number[], limit = 10) {
      const { data } = await api.get('/search', { params: { q: JSON.stringify(vec), limit } });
      return z.array(z.object({ id: z.string(), kind: z.string(), text: z.string(), distance: z.number() })).parse(data);
    },
    async getLeaderboards(limit = 10) {
      const { data } = await api.get('/leaderboard', { params: { limit } });
      return z.array(z.object({ user_id: z.string(), avg_score: z.number(), attempts: z.number() })).parse(data);
    },
    async getBestPractices(filters: { product?: string; work_type?: string; procedure?: string } = {}) {
      const { data } = await api.get('/best-practices', { params: filters });
      return z.array(z.object({
        bp_id: z.string(),
        project_uid: z.string(),
        title: z.string(),
        description: z.string().optional(),
        tags: z.array(z.string()).optional(),
        created_at: z.string(),
        thumb_url: z.string().optional(),
      })).parse(data);
    },
    async assignComms(message_id: string, project_uid: string) {
      const { data } = await api.post('/comms/assign', { message_id, project_uid });
      return data as { success?: boolean };
    },
    async getMediaUrl(media_id: string) {
      const { data } = await api.get(`/media/${media_id}`);
      return z.object({ url: z.string().url() }).parse(data).url;
    },
    async getModelStatus() {
      const { data } = await api.get('/vision/status');
      return data as { model: string; version: string; device: string };
    },
    async predictImage(input: { s3_path: string; work_type?: string }) {
      const { data } = await api.post('/vision/predict', input);
      return data as { predicted_label: string; confidences?: Record<string, number>; rubric_scores?: Record<string, number>; model_version?: string };
    },
  };
}


