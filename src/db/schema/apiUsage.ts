import { pgTable, uuid, date, integer, unique } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './users';

export const apiUsage = pgTable('api_usage', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: date('date').defaultNow().notNull(),
  requestsMade: integer('requests_made').default(0).notNull(),
  tokensUsed: integer('tokens_used').default(0).notNull(),
}, (table) => ({
  userDateUnique: unique().on(table.userId, table.date),
}));

export const apiUsageRelations = relations(apiUsage, ({ one }) => ({
  user: one(users, {
    fields: [apiUsage.userId],
    references: [users.id],
  }),
}));
