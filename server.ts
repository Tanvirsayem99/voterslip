import 'dotenv/config';
import { bootstrap } from './backend/bootstrap.ts';

bootstrap().catch((err) => {
  console.error('Failed to start NestJS server:', err);
  process.exit(1);
});
