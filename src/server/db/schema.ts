/**
 * MVP data model (see docs/PLAN.md, "Data model").
 *
 * Conventions:
 * - Every content table has a `status` so the public only ever sees `published` rows.
 * - `locale` exists from day one so other languages are an addition later, not a rewrite.
 * - We store links and our own summaries, never copies of other people's content.
 * - Row-level security policies live in a hand-written migration
 *   (drizzle/0001_rls_and_search.sql), because security belongs in the database.
 */
import { sql, type SQL } from "drizzle-orm";
import {
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// ---------- Custom types ----------

/** Postgres full-text search vector. Drizzle has no built-in type for it. */
const tsvector = customType<{ data: string }>({
  dataType() {
    return "tsvector";
  },
});

// ---------- Enums ----------

export const contentStatus = pgEnum("content_status", [
  "draft",
  "in_review",
  "published",
  "archived",
]);

export const resourceType = pgEnum("resource_type", ["article", "video", "podcast", "book"]);

export const audienceLevel = pgEnum("audience_level", ["beginner", "intermediate", "advanced"]);

/** How a resource is used on a question page. Order here = order on the page. */
export const questionResourceRole = pgEnum("question_resource_role", [
  "start_here",
  "go_deeper",
  "objection",
  "other_view",
]);

export const permissionStatus = pgEnum("permission_status", [
  "not_contacted",
  "notified",
  "granted",
  "declined",
  "no_response",
]);

export const submissionStatus = pgEnum("submission_status", [
  "new",
  "reviewed",
  "accepted",
  "rejected",
]);

/** Only `editor` is used in the MVP; more roles come with contributor accounts. */
export const profileRole = pgEnum("profile_role", ["editor"]);

// ---------- Shared columns ----------

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ---------- Tables ----------

export const category = pgTable("category", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
  locale: text("locale").notNull().default("en"),
  ...timestamps,
});

export const question = pgTable(
  "question",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    categoryId: uuid("category_id").references(() => category.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    /** The editor's own short answer (plain text / light markdown). */
    shortAnswer: text("short_answer").notNull().default(""),
    /** Set when a theological reviewer approves the short answer; null = draft. */
    answerReviewedAt: timestamp("answer_reviewed_at", { withTimezone: true }),
    status: contentStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    locale: text("locale").notNull().default("en"),
    /** Weighted search vector, kept up to date by Postgres itself. */
    search: tsvector("search").generatedAlwaysAs(
      (): SQL =>
        sql`setweight(to_tsvector('english', coalesce(${question.title}, '')), 'A') || setweight(to_tsvector('english', coalesce(${question.shortAnswer}, '')), 'B')`,
    ),
    ...timestamps,
  },
  (t) => [
    index("question_status_idx").on(t.status),
    index("question_search_idx").using("gin", t.search),
    index("question_title_trgm_idx").using("gin", sql`${t.title} gin_trgm_ops`),
  ],
);

export const organization = pgTable("organization", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  websiteUrl: text("website_url").notNull(),
  /** Page describing the ministry's reuse or linking policy, if any. */
  permissionsUrl: text("permissions_url"),
  permissionStatus: permissionStatus("permission_status").notNull().default("not_contacted"),
  ...timestamps,
});

export const creator = pgTable("creator", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  bioShort: text("bio_short"),
  organizationId: uuid("organization_id").references(() => organization.id, {
    onDelete: "set null",
  }),
  ...timestamps,
});

export const resource = pgTable(
  "resource",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    /** Link to the original. We never host a copy. */
    url: text("url").notNull(),
    type: resourceType("type").notNull(),
    /** The editor's 40–80 word summary. */
    summary: text("summary").notNull().default(""),
    audience: audienceLevel("audience").notNull().default("beginner"),
    /** Free-text tradition tag, e.g. "Protestant", "Catholic", "Orthodox", "General". */
    tradition: text("tradition"),
    durationMinutes: integer("duration_minutes"),
    creatorId: uuid("creator_id").references(() => creator.id, { onDelete: "set null" }),
    organizationId: uuid("organization_id").references(() => organization.id, {
      onDelete: "set null",
    }),
    status: contentStatus("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    /** Consecutive failed link checks. Hidden from the public at 2. */
    linkFailCount: integer("link_fail_count").notNull().default(0),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }),
    locale: text("locale").notNull().default("en"),
    search: tsvector("search").generatedAlwaysAs(
      (): SQL =>
        sql`setweight(to_tsvector('english', coalesce(${resource.title}, '')), 'A') || setweight(to_tsvector('english', coalesce(${resource.summary}, '')), 'B')`,
    ),
    ...timestamps,
  },
  (t) => [
    index("resource_status_idx").on(t.status),
    index("resource_search_idx").using("gin", t.search),
    index("resource_title_trgm_idx").using("gin", sql`${t.title} gin_trgm_ops`),
  ],
);

export const questionResource = pgTable(
  "question_resource",
  {
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    resourceId: uuid("resource_id")
      .notNull()
      .references(() => resource.id, { onDelete: "cascade" }),
    role: questionResourceRole("role").notNull(),
    /** Lower rank shows first within a role. */
    rank: integer("rank").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.questionId, t.resourceId] }),
    // A question page has exactly one "Start here" resource.
    uniqueIndex("question_resource_one_start_here_idx")
      .on(t.questionId)
      .where(sql`${t.role} = 'start_here'`),
  ],
);

export const submission = pgTable("submission", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  note: text("note"),
  status: submissionStatus("status").notNull().default("new"),
  ...timestamps,
});

export const outreachLog = pgTable("outreach_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id")
    .notNull()
    .references(() => organization.id, { onDelete: "cascade" }),
  sentAt: timestamp("sent_at", { withTimezone: true }).notNull().defaultNow(),
  outcome: text("outcome"),
  ...timestamps,
});

/**
 * One row per editor. `user_id` points at Supabase's auth.users table; that
 * foreign key is added in the hand-written migration because Drizzle does not
 * manage the `auth` schema.
 */
export const profile = pgTable("profile", {
  userId: uuid("user_id").primaryKey(),
  role: profileRole("role").notNull().default("editor"),
  displayName: text("display_name"),
  ...timestamps,
});
