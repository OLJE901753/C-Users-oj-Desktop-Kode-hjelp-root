import { Controller, Post, Body, Get, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import axios from 'axios';
import { PrismaClient } from '@db';
import { Audit } from '@common';

const prisma = new PrismaClient();

@Controller('quiz')
export class QuizController {
  @Get('next')
  async next(@Req() req: Request, @Query('work_type') workType?: string) {
    const userId = (req as any).user?.sub || 'anonymous';
    // Avoid repeats: exclude media with attempts by this user in last 30 days
    const exclude = await prisma.$queryRaw<any[]>`
      SELECT DISTINCT quiz_id FROM quiz_attempt WHERE user_id = ${userId} AND started_at > now() - interval '30 days'
    `;
    const excludeIds = exclude.map((r: any) => r.quiz_id);
    const candidates = await prisma.$queryRaw<any[]>`
      SELECT mi.media_id, mi.s3_path, COALESCE(max(CASE WHEN vl.assigned_by = 'ai' THEN vl.confidence END), 0.5) AS ai_conf
      FROM media_item mi
      LEFT JOIN vision_label vl ON vl.media_id = mi.media_id
      WHERE ${workType || ''} = '' OR mi.work_type = ${workType}
      GROUP BY mi.media_id, mi.s3_path
      ORDER BY ai_conf ASC
      LIMIT 50
    `;
    const pick =
      candidates.find((c: any) => !excludeIds.includes(c.media_id)) ||
      candidates[0];
    if (!pick) return { done: true };
    const difficulty = Math.min(
      5,
      Math.max(1, 5 - Math.floor((pick.ai_conf || 0.5) * 5)),
    );
    await prisma.quiz_attempt.create({
      data: { user_id: userId, quiz_id: pick.media_id, answers: [], score: 0 },
    } as any);
    return { media_id: pick.media_id, s3_path: pick.s3_path, difficulty };
  }

  @Post('answer')
  @Audit('quiz.answer')
  async answer(
    @Req() req: Request,
    @Body() payload: { media_id: string; selected_label: string },
  ) {
    const userId = (req as any).user?.sub || 'anonymous';
    const mediaId = payload.media_id;
    const selected = payload.selected_label;

    const ai = await prisma.$queryRaw<any[]>`
      SELECT label, confidence FROM vision_label WHERE media_id = ${mediaId} AND assigned_by = 'ai' ORDER BY confidence DESC LIMIT 1
    `;
    const humans = await prisma.$queryRaw<any[]>`
      SELECT label, COUNT(*) AS c FROM vision_label WHERE media_id = ${mediaId} AND assigned_by <> 'ai' GROUP BY label ORDER BY c DESC
    `;
    const totalHuman = humans.reduce((s: number, r: any) => s + Number(r.c), 0);
    const top = humans[0];
    const consensus =
      totalHuman > 0 && Number(top?.c || 0) / totalHuman >= 0.7
        ? top.label
        : null;
    const correctLabel = consensus || ai[0]?.label || null;
    const correct = correctLabel ? selected === correctLabel : null;

    const aiConf = ai[0]?.confidence ?? 0.5;
    const difficulty = Math.min(5, Math.max(1, 5 - Math.floor(aiConf * 5)));
    const score = correct === null ? 0 : (correct ? 1 : 0) * difficulty;

    const attempt = await prisma.$queryRaw<any[]>`
      SELECT * FROM quiz_attempt WHERE user_id = ${userId} AND quiz_id = ${mediaId} AND completed_at IS NULL ORDER BY started_at DESC LIMIT 1
    `;
    const startedAt = attempt[0]?.started_at
      ? new Date(attempt[0].started_at)
      : new Date();
    const latency_ms = Date.now() - startedAt.getTime();
    await prisma.quiz_attempt.updateMany({
      where: { user_id: userId, quiz_id: mediaId, completed_at: null } as any,
      data: {
        answers: [{ media_id: mediaId, choice_id: selected, correct }],
        score,
        completed_at: new Date() as any,
      },
    } as any);

    // Disagreement flag
    const disagreeRate =
      totalHuman > 0 ? 1 - Number(top?.c || 0) / totalHuman : 0;
    if (disagreeRate > 0.3) {
      await prisma.$executeRawUnsafe(
        `UPDATE vision_label SET review_status='disputed' WHERE media_id=$1`,
        mediaId,
      );
    }

    // Update training_report aggregate (simple upsert)
    await prisma.$executeRawUnsafe(
      `INSERT INTO training_report (report_id, user_id, summary, created_at) VALUES (gen_random_uuid(), $1, 'auto', now())
       ON CONFLICT (report_id) DO NOTHING`,
      userId,
    );

    return {
      correct,
      explanation: correctLabel ? `Expected: ${correctLabel}` : 'No consensus',
      score,
      difficulty,
      latency_ms,
    };
  }

  @Post('challenge')
  async challenge(
    @Body()
    body: {
      media_ids: string[];
      work_type?: string;
      difficulty_hint?: number;
    },
  ) {
    const items = body.media_ids || [];
    await prisma.$executeRawUnsafe(
      `INSERT INTO work_event (event_id, project_uid, type, occurred_at, actor, payload)
       SELECT gen_random_uuid(), mi.project_uid, 'quiz_challenge', now(), 'supervisor', jsonb_build_object('media_id', mi.media_id, 'work_type', mi.work_type, 'difficulty', $1)
       FROM media_item mi WHERE mi.media_id = ANY($2::uuid[])`,
      body.difficulty_hint || null,
      items,
    );
    return { inserted: items.length };
  }
}
