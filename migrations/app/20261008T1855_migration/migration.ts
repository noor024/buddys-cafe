#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b33ed683649ffd778bc122dc53c421845f995c7634e77c50ca58cca36bd2cc32/contract';
import startContract from '../../snapshots/b33ed683649ffd778bc122dc53c421845f995c7634e77c50ca58cca36bd2cc32/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/df18363dfac2ccc93f492a86fe526ddd4293f0ce7226688aee84c03e894c3550/contract';
import endContract from '../../snapshots/df18363dfac2ccc93f492a86fe526ddd4293f0ce7226688aee84c03e894c3550/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customerEmail', 'text', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customerName', 'text', {
          notNull: true,
          default: lit('Customer'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('customerPhone', 'text', {
          notNull: true,
          default: lit(''),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('deliveryAddress', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('orderType', 'text', {
          notNull: true,
          default: lit('Pickup'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'orders',
        column: col('paymentMethod', 'text', {
          notNull: true,
          default: lit('Pay at café'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
