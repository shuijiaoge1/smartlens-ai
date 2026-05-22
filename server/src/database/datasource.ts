import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

config({ path: resolve(__dirname, '../../.env') });

export default new DataSource({
  type: 'better-sqlite3',
  database: resolve(__dirname, '../../data/smartlens.db'),
  entities: [resolve(__dirname, '../modules/**/entities/*.entity{.ts,.js}')],
  migrations: [resolve(__dirname, 'migrations/*{.ts,.js}')],
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
});
