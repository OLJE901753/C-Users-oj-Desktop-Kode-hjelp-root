import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PrismaClient } from '@db';
import { connect } from 'nats';

@Injectable()
export class CommsService {
  private readonly logger = new Logger(CommsService.name);
  private prisma = new PrismaClient();

  constructor(private readonly http: HttpService) {}

  private async getGraphToken(): Promise<string> {
    const tenant = process.env.MS_TENANT_ID!;
    const clientId = process.env.MS_CLIENT_ID!;
    const clientSecret = process.env.MS_CLIENT_SECRET!;
    if (!tenant || !clientId || !clientSecret) {
      this.logger.warn('Graph credentials missing');
      return '';
    }
    const form = new URLSearchParams();
    form.set('grant_type', 'client_credentials');
    form.set('client_id', clientId);
    form.set('client_secret', clientSecret);
    form.set('scope', 'https://graph.microsoft.com/.default');
    const url = `https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`;
    const resp = await firstValueFrom(
      this.http.post(url, form.toString(), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }),
    );
    return resp.data.access_token as string;
  }

  private extractProjectUidFromChannel(name?: string): string | null {
    if (!name) return null;
    const m = name.match(/^\[PROJ-([A-Z0-9\-]+)\]/);
    return m?.[1] || null;
  }

  private extractProjectUidFromSubject(subject?: string): string | null {
    if (!subject) return null;
    const m = subject.match(/\[PROJ:([A-Z0-9\-]+)\]/);
    return m?.[1] || null;
  }

  @Cron('0 */2 * * * *')
  async pullTeams() {
    const token = await this.getGraphToken();
    if (!token) return;
    try {
      // Example: list teams, then channels, then messages (pseudo minimal)
      const teams = await firstValueFrom(
        this.http.get('https://graph.microsoft.com/v1.0/teams', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      const nc = await connect({
        servers: process.env.NATS_URL || 'nats://localhost:4222',
      });
      for (const team of teams.data.value ?? []) {
        const channels = await firstValueFrom(
          this.http.get(
            `https://graph.microsoft.com/v1.0/teams/${team.id}/channels`,
            { headers: { Authorization: `Bearer ${token}` } },
          ),
        );
        for (const ch of channels.data.value ?? []) {
          const proj = this.extractProjectUidFromChannel(ch.displayName);
          const msgs = await firstValueFrom(
            this.http.get(
              `https://graph.microsoft.com/v1.0/teams/${team.id}/channels/${ch.id}/messages?$top=20`,
              { headers: { Authorization: `Bearer ${token}` } },
            ),
          );
          for (const m of msgs.data.value ?? []) {
            const bodyText = m.body?.content || '';
            await this.prisma.comms_message.create({
              data: {
                project_uid: null, // map proj -> UUID in future
                channel: 'chat',
                sender:
                  m.from?.user?.displayName || m.from?.user?.id || 'unknown',
                recipient: ch.displayName || 'channel',
                body: bodyText,
                sent_at: new Date(m.createdDateTime || Date.now()) as any,
                metadata: {
                  teamId: team.id,
                  channelId: ch.id,
                  messageId: m.id,
                  tag: proj,
                },
              },
            } as any);
            nc.publish(
              'comms.ingested',
              new TextEncoder().encode(
                JSON.stringify({ source: 'teams', id: m.id }),
              ),
            );
          }
        }
      }
      await nc.drain();
    } catch (e) {
      this.logger.error('pullTeams failed', e as any);
    }
  }

  @Cron('30 */2 * * * *')
  async pullOutlook() {
    const token = await this.getGraphToken();
    if (!token) return;
    try {
      // Example: list messages for the app's mailbox (requires proper permissions)
      const resp = await firstValueFrom(
        this.http.get('https://graph.microsoft.com/v1.0/me/messages?$top=20', {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      const nc = await connect({
        servers: process.env.NATS_URL || 'nats://localhost:4222',
      });
      for (const m of resp.data.value ?? []) {
        const proj = this.extractProjectUidFromSubject(m.subject);
        await this.prisma.comms_message.create({
          data: {
            project_uid: null, // map proj -> UUID in future
            channel: 'email',
            sender: m.from?.emailAddress?.address || 'unknown',
            recipient: m.toRecipients?.[0]?.emailAddress?.address || 'unknown',
            body: m.body?.content || '',
            sent_at: new Date(m.sentDateTime || Date.now()) as any,
            metadata: { messageId: m.id, subject: m.subject, tag: proj },
          },
        } as any);
        nc.publish(
          'comms.ingested',
          new TextEncoder().encode(
            JSON.stringify({ source: 'outlook', id: m.id }),
          ),
        );
      }
      await nc.drain();
    } catch (e) {
      this.logger.error('pullOutlook failed', e as any);
    }
  }
}
