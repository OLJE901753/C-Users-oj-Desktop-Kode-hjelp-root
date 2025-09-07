import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { SecureController } from './secure.controller';
import { AuthController } from './routes/auth.controller';
import { ProjectsController } from './routes/projects.controller';
import { MediaController } from './routes/media.controller';
import { VisionController } from './routes/vision.controller';
import { QuizController } from './routes/quiz.controller';
import { LeaderboardController } from './routes/leaderboard.controller';
import { SearchController } from './routes/search.controller';
import { CommsController } from './routes/comms.controller';
import { CostsController } from './routes/costs.controller';
import { WorkController } from './routes/work.controller';
import { E2eController } from './routes/e2e.controller';

@Module({
  controllers: [
    HealthController,
    SecureController,
    AuthController,
    ProjectsController,
    MediaController,
    VisionController,
    QuizController,
    LeaderboardController,
    SearchController,
    CommsController,
    CostsController,
    WorkController,
    E2eController,
  ],
})
export class AppModule {}
