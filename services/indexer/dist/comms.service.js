"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var CommsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommsService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const axios_1 = require("@nestjs/axios");
const rxjs_1 = require("rxjs");
const _db_1 = require("@db");
const nats_1 = require("nats");
let CommsService = CommsService_1 = class CommsService {
    http;
    logger = new common_1.Logger(CommsService_1.name);
    prisma = new _db_1.PrismaClient();
    constructor(http) {
        this.http = http;
    }
    async getGraphToken() {
        const tenant = process.env.MS_TENANT_ID;
        const clientId = process.env.MS_CLIENT_ID;
        const clientSecret = process.env.MS_CLIENT_SECRET;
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
        const resp = await (0, rxjs_1.firstValueFrom)(this.http.post(url, form.toString(), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        }));
        return resp.data.access_token;
    }
    extractProjectUidFromChannel(name) {
        if (!name)
            return null;
        const m = name.match(/^\[PROJ-([A-Z0-9\-]+)\]/);
        return m?.[1] || null;
    }
    extractProjectUidFromSubject(subject) {
        if (!subject)
            return null;
        const m = subject.match(/\[PROJ:([A-Z0-9\-]+)\]/);
        return m?.[1] || null;
    }
    async pullTeams() {
        const token = await this.getGraphToken();
        if (!token)
            return;
        try {
            // Example: list teams, then channels, then messages (pseudo minimal)
            const teams = await (0, rxjs_1.firstValueFrom)(this.http.get('https://graph.microsoft.com/v1.0/teams', { headers: { Authorization: `Bearer ${token}` } }));
            const nc = await (0, nats_1.connect)({ servers: process.env.NATS_URL || 'nats://localhost:4222' });
            for (const team of teams.data.value ?? []) {
                const channels = await (0, rxjs_1.firstValueFrom)(this.http.get(`https://graph.microsoft.com/v1.0/teams/${team.id}/channels`, { headers: { Authorization: `Bearer ${token}` } }));
                for (const ch of channels.data.value ?? []) {
                    const proj = this.extractProjectUidFromChannel(ch.displayName);
                    const msgs = await (0, rxjs_1.firstValueFrom)(this.http.get(`https://graph.microsoft.com/v1.0/teams/${team.id}/channels/${ch.id}/messages?$top=20`, { headers: { Authorization: `Bearer ${token}` } }));
                    for (const m of msgs.data.value ?? []) {
                        const bodyText = m.body?.content || '';
                        await this.prisma.comms_message.create({
                            data: {
                                project_uid: null, // map proj -> UUID in future
                                channel: 'chat',
                                sender: m.from?.user?.displayName || m.from?.user?.id || 'unknown',
                                recipient: ch.displayName || 'channel',
                                body: bodyText,
                                sent_at: new Date(m.createdDateTime || Date.now()),
                                metadata: { teamId: team.id, channelId: ch.id, messageId: m.id, tag: proj },
                            },
                        });
                        nc.publish('comms.ingested', new TextEncoder().encode(JSON.stringify({ source: 'teams', id: m.id })));
                    }
                }
            }
            await nc.drain();
        }
        catch (e) {
            this.logger.error('pullTeams failed', e);
        }
    }
    async pullOutlook() {
        const token = await this.getGraphToken();
        if (!token)
            return;
        try {
            // Example: list messages for the app's mailbox (requires proper permissions)
            const resp = await (0, rxjs_1.firstValueFrom)(this.http.get('https://graph.microsoft.com/v1.0/me/messages?$top=20', { headers: { Authorization: `Bearer ${token}` } }));
            const nc = await (0, nats_1.connect)({ servers: process.env.NATS_URL || 'nats://localhost:4222' });
            for (const m of resp.data.value ?? []) {
                const proj = this.extractProjectUidFromSubject(m.subject);
                await this.prisma.comms_message.create({
                    data: {
                        project_uid: null, // map proj -> UUID in future
                        channel: 'email',
                        sender: m.from?.emailAddress?.address || 'unknown',
                        recipient: m.toRecipients?.[0]?.emailAddress?.address || 'unknown',
                        body: m.body?.content || '',
                        sent_at: new Date(m.sentDateTime || Date.now()),
                        metadata: { messageId: m.id, subject: m.subject, tag: proj },
                    },
                });
                nc.publish('comms.ingested', new TextEncoder().encode(JSON.stringify({ source: 'outlook', id: m.id })));
            }
            await nc.drain();
        }
        catch (e) {
            this.logger.error('pullOutlook failed', e);
        }
    }
};
exports.CommsService = CommsService;
__decorate([
    (0, schedule_1.Cron)('0 */2 * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CommsService.prototype, "pullTeams", null);
__decorate([
    (0, schedule_1.Cron)('30 */2 * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CommsService.prototype, "pullOutlook", null);
exports.CommsService = CommsService = CommsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], CommsService);
//# sourceMappingURL=comms.service.js.map