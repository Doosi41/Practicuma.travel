#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/8dba99489285b4b34f76ff32accf42c1af18a244a889fd671f048f0b306d282f/contract';
import endContract from '../../snapshots/8dba99489285b4b34f76ff32accf42c1af18a244a889fd671f048f0b306d282f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c13a60c1da94ea940806410080161f9555da6383d4bca8bfb8bceeb0a71a9eed/contract';
import startContract from '../../snapshots/c13a60c1da94ea940806410080161f9555da6383d4bca8bfb8bceeb0a71a9eed/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('traveler'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_email_key',
        columns: ['email'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
