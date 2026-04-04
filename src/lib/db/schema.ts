import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  primaryKey,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ────────────────────────────────────────────────────────────────────

export const userRoleEnum = pgEnum("user_role", [
  "free",
  "pro",
  "team",
  "enterprise",
]);

export const evaluationStatusEnum = pgEnum("evaluation_status", [
  "pending",
  "running",
  "completed",
  "failed",
]);

export const progressStatusEnum = pgEnum("progress_status", [
  "locked",
  "in_progress",
  "completed",
]);

export const usageActionEnum = pgEnum("usage_action", [
  "analyze",
  "generate",
  "evaluate",
]);

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable(
  "users",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    email: text("email").notNull(),
    name: text("name"),
    image: text("image"),
    emailVerified: timestamp("email_verified", { withTimezone: true }),
    role: userRoleEnum("role").notNull().default("free"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)]
);

// ─── Accounts (NextAuth) ──────────────────────────────────────────────────────

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [
    primaryKey({ columns: [t.provider, t.providerAccountId] }),
    index("accounts_user_id_idx").on(t.userId),
  ]
);

// ─── Sessions (NextAuth) ──────────────────────────────────────────────────────

export const sessions = pgTable(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_user_id_idx").on(t.userId)]
);

// ─── Verification Tokens (NextAuth) ──────────────────────────────────────────

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })]
);

// ─── Prompts ──────────────────────────────────────────────────────────────────

export const prompts = pgTable(
  "prompts",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    content: text("content").notNull(),
    systemPrompt: text("system_prompt"),
    model: text("model"),
    version: integer("version").notNull().default(1),
    isPublic: boolean("is_public").notNull().default(false),
    forkFromId: text("fork_from_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("prompts_user_id_idx").on(t.userId),
    index("prompts_is_public_idx").on(t.isPublic),
    index("prompts_created_at_idx").on(t.createdAt),
  ]
);

// ─── Analyses ─────────────────────────────────────────────────────────────────

export const analyses = pgTable(
  "analyses",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    promptId: text("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    overallScore: integer("overall_score").notNull(),
    clarityScore: integer("clarity_score").notNull(),
    structureScore: integer("structure_score").notNull(),
    completenessScore: integer("completeness_score").notNull(),
    examplesScore: integer("examples_score").notNull(),
    formatScore: integer("format_score").notNull(),
    securityScore: integer("security_score").notNull(),
    suggestions: jsonb("suggestions").$type<string[]>().notNull().default([]),
    techniqueRecommendations: jsonb("technique_recommendations")
      .$type<Array<{ techniqueId: string; reason: string; priority: number }>>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("analyses_prompt_id_idx").on(t.promptId)]
);

// ─── Evaluations ──────────────────────────────────────────────────────────────

export const evaluations = pgTable(
  "evaluations",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    promptId: text("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    config: jsonb("config")
      .$type<{
        models: string[];
        testCases: Array<{ input: string; expectedOutput?: string }>;
        metrics: string[];
        temperature?: number;
        maxTokens?: number;
      }>()
      .notNull(),
    results: jsonb("results")
      .$type<
        Array<{
          model: string;
          testCaseIndex: number;
          output: string;
          latency: number;
          tokens: number;
          cost: number;
          scores: Record<string, number>;
        }>
      >()
      .default([]),
    status: evaluationStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("evaluations_prompt_id_idx").on(t.promptId),
    index("evaluations_user_id_idx").on(t.userId),
    index("evaluations_status_idx").on(t.status),
  ]
);

// ─── Techniques ───────────────────────────────────────────────────────────────

export const techniques = pgTable(
  "techniques",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    description: text("description").notNull(),
    whenToUse: text("when_to_use").notNull(),
    examples: jsonb("examples")
      .$type<Array<{ title: string; prompt: string; explanation: string }>>()
      .notNull()
      .default([]),
    modelCompatibility: jsonb("model_compatibility")
      .$type<Record<string, "high" | "medium" | "low">>()
      .notNull()
      .default({}),
    difficulty: integer("difficulty").notNull(),
  },
  (t) => [
    uniqueIndex("techniques_slug_idx").on(t.slug),
    index("techniques_category_idx").on(t.category),
  ]
);

// ─── Lessons ──────────────────────────────────────────────────────────────────

export const lessons = pgTable(
  "lessons",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    levelNumber: integer("level_number").notNull(),
    order: integer("order").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull(),
    content: jsonb("content")
      .$type<{
        sections: Array<{
          type: "text" | "code" | "example" | "tip";
          body: string;
        }>;
      }>()
      .notNull(),
    exercises: jsonb("exercises")
      .$type<
        Array<{
          id: string;
          instruction: string;
          starterPrompt?: string;
          hints: string[];
        }>
      >()
      .notNull()
      .default([]),
    quizzes: jsonb("quizzes")
      .$type<
        Array<{
          id: string;
          question: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }>
      >()
      .notNull()
      .default([]),
  },
  (t) => [
    uniqueIndex("lessons_slug_idx").on(t.slug),
    index("lessons_level_order_idx").on(t.levelNumber, t.order),
  ]
);

// ─── User Progress ────────────────────────────────────────────────────────────

export const userProgress = pgTable(
  "user_progress",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: progressStatusEnum("status").notNull().default("locked"),
    score: integer("score"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("user_progress_user_lesson_idx").on(t.userId, t.lessonId),
    index("user_progress_user_id_idx").on(t.userId),
    index("user_progress_status_idx").on(t.status),
  ]
);

// ─── Subscriptions ────────────────────────────────────────────────────────────

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    stripeCustomerId: text("stripe_customer_id").notNull(),
    stripeSubscriptionId: text("stripe_subscription_id").notNull(),
    stripePriceId: text("stripe_price_id").notNull(),
    status: text("status").notNull(),
    currentPeriodStart: timestamp("current_period_start", {
      withTimezone: true,
    }).notNull(),
    currentPeriodEnd: timestamp("current_period_end", {
      withTimezone: true,
    }).notNull(),
  },
  (t) => [
    uniqueIndex("subscriptions_user_id_idx").on(t.userId),
    uniqueIndex("subscriptions_stripe_subscription_id_idx").on(
      t.stripeSubscriptionId
    ),
    index("subscriptions_stripe_customer_id_idx").on(t.stripeCustomerId),
  ]
);

// ─── Usage Records ────────────────────────────────────────────────────────────

export const usageRecords = pgTable(
  "usage_records",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    action: usageActionEnum("action").notNull(),
    tokens: integer("tokens").notNull().default(0),
    cost: integer("cost").notNull().default(0), // stored in microcents
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("usage_records_user_id_idx").on(t.userId),
    index("usage_records_created_at_idx").on(t.createdAt),
    index("usage_records_action_idx").on(t.action),
  ]
);

// ─── Prompt Reviews ───────────────────────────────────────────────────────────

export const promptReviews = pgTable(
  "prompt_reviews",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    promptId: text("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(), // 1-5
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("prompt_reviews_prompt_user_idx").on(t.promptId, t.userId),
    index("prompt_reviews_prompt_id_idx").on(t.promptId),
    index("prompt_reviews_rating_idx").on(t.rating),
  ]
);

// ─── Prompt Favorites ─────────────────────────────────────────────────────────

export const promptFavorites = pgTable(
  "prompt_favorites",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    promptId: text("prompt_id")
      .notNull()
      .references(() => prompts.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("prompt_favorites_prompt_user_idx").on(t.promptId, t.userId),
    index("prompt_favorites_user_id_idx").on(t.userId),
  ]
);

// ─── Relations ────────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many, one }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  prompts: many(prompts),
  evaluations: many(evaluations),
  userProgress: many(userProgress),
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  usageRecords: many(usageRecords),
  promptReviews: many(promptReviews),
  promptFavorites: many(promptFavorites),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const promptsRelations = relations(prompts, ({ one, many }) => ({
  user: one(users, { fields: [prompts.userId], references: [users.id] }),
  forkFrom: one(prompts, {
    fields: [prompts.forkFromId],
    references: [prompts.id],
    relationName: "forks",
  }),
  forks: many(prompts, { relationName: "forks" }),
  analyses: many(analyses),
  evaluations: many(evaluations),
  reviews: many(promptReviews),
  favorites: many(promptFavorites),
}));

export const analysesRelations = relations(analyses, ({ one }) => ({
  prompt: one(prompts, {
    fields: [analyses.promptId],
    references: [prompts.id],
  }),
}));

export const evaluationsRelations = relations(evaluations, ({ one }) => ({
  prompt: one(prompts, {
    fields: [evaluations.promptId],
    references: [prompts.id],
  }),
  user: one(users, {
    fields: [evaluations.userId],
    references: [users.id],
  }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
  lesson: one(lessons, {
    fields: [userProgress.lessonId],
    references: [lessons.id],
  }),
}));

export const lessonsRelations = relations(lessons, ({ many }) => ({
  userProgress: many(userProgress),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

export const usageRecordsRelations = relations(usageRecords, ({ one }) => ({
  user: one(users, {
    fields: [usageRecords.userId],
    references: [users.id],
  }),
}));

export const promptReviewsRelations = relations(promptReviews, ({ one }) => ({
  prompt: one(prompts, {
    fields: [promptReviews.promptId],
    references: [prompts.id],
  }),
  user: one(users, {
    fields: [promptReviews.userId],
    references: [users.id],
  }),
}));

export const promptFavoritesRelations = relations(
  promptFavorites,
  ({ one }) => ({
    prompt: one(prompts, {
      fields: [promptFavorites.promptId],
      references: [prompts.id],
    }),
    user: one(users, {
      fields: [promptFavorites.userId],
      references: [users.id],
    }),
  })
);

// ─── Type Exports ─────────────────────────────────────────────────────────────

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Account = typeof accounts.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Prompt = typeof prompts.$inferSelect;
export type NewPrompt = typeof prompts.$inferInsert;
export type Analysis = typeof analyses.$inferSelect;
export type NewAnalysis = typeof analyses.$inferInsert;
export type Evaluation = typeof evaluations.$inferSelect;
export type NewEvaluation = typeof evaluations.$inferInsert;
export type Technique = typeof techniques.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type UsageRecord = typeof usageRecords.$inferSelect;
export type PromptReview = typeof promptReviews.$inferSelect;
export type PromptFavorite = typeof promptFavorites.$inferSelect;
