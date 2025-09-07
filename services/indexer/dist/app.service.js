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
var AppService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const _db_1 = require("@db");
const nats_1 = require("nats");
let AppService = AppService_1 = class AppService {
    logger = new common_1.Logger(AppService_1.name);
    prisma = new _db_1.PrismaClient();
    async indexTick() {
        // Find unindexed spec chunks or media to embed
        const todo = await this.prisma.$queryRaw `SELECT chunk_id AS id, text FROM spec_chunk LIMIT 10`;
        if (todo.length === 0)
            return;
        // TODO: call embedding provider (OpenAI/Local) to get vectors
        this.logger.log(`Indexing ${todo.length} chunks`);
        const nc = await (0, nats_1.connect)({ servers: process.env.NATS_URL || 'nats://localhost:4222' });
        for (const t of todo) {
            nc.publish('indexer.events', new TextEncoder().encode(JSON.stringify({ kind: 'spec_chunk', id: t.id })));
        }
        await nc.drain();
    }
};
exports.AppService = AppService;
__decorate([
    (0, schedule_1.Cron)('*/30 * * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AppService.prototype, "indexTick", null);
exports.AppService = AppService = AppService_1 = __decorate([
    (0, common_1.Injectable)()
], AppService);
//# sourceMappingURL=app.service.js.map