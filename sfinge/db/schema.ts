import { integer, text, sqliteTable } from "drizzle-orm/sqlite-core";

export const catalog = sqliteTable("catalog", {
  id: integer("id").primaryKey(),
  version: integer("version").notNull(),
  data: text("data").notNull(),
});
export const managers = sqliteTable("managers", {
  userId: text("user_id").primaryKey(),
  created: integer("created").notNull(),
});
