import { real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const addedFacilities = sqliteTable("added_facilities", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  region: text("region").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  phone: text("phone").notNull().default(""),
  info: text("info").notNull().default(""),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  source: text("source").notNull(),
  date: text("date").notNull(),
});

