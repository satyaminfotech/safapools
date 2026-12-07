import {sqliteTable, text, integer} from "drizzle-orm/sqlite-core";
export const staff=sqliteTable("staff",{id:text().primaryKey(),role:text().notNull()});
export const revisions=sqliteTable("revisions",{id:text().primaryKey(),data:text().notNull(),actor:text().notNull(),created:text().notNull()});
export const settings=sqliteTable("settings",{id:text().primaryKey(),value:text().notNull()});
export const leads=sqliteTable("leads",{id:text().primaryKey(),key:text().notNull().unique(),fingerprint:text().notNull(),created:text().notNull(),data:text().notNull(),status:text().notNull(),assignee:text()});
export const activities=sqliteTable("activities",{id:text().primaryKey(),lead:text().notNull(),actor:text().notNull(),created:text().notNull(),detail:text().notNull()});
export const outbox=sqliteTable("outbox",{id:text().primaryKey(),lead:text().notNull().unique(),type:text().notNull(),created:text().notNull(),attempts:integer().notNull(),state:text().notNull()});
