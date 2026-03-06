// import 'reflect-metadata';
import { DataSource, DataSourceOptions } from 'typeorm';
import { runSeeders, SeederOptions } from 'typeorm-extension';
import { config } from "dotenv"
import { User } from '../../domain/entities/user.entity';
import adminSeeder from './seeds/adminSeeder';
import { Task } from '../../domain/entities/task.entity';

config();

const datasource :DataSourceOptions & SeederOptions={
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [User,Task],
  migrations: ['./src/infra/database/migrations/*.ts'],
  synchronize: false, 
  seeds: [adminSeeder],
}

export const AppDataSource = new DataSource(datasource);