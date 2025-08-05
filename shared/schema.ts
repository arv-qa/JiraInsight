import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const jiraCredentials = pgTable("jira_credentials", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  domain: text("domain").notNull(),
  email: text("email").notNull(),
  apiToken: text("api_token").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertJiraCredentialsSchema = createInsertSchema(jiraCredentials).pick({
  domain: true,
  email: true,
  apiToken: true,
});

export const jiraIssueSchema = z.object({
  key: z.string(),
  summary: z.string(),
  description: z.string().optional(),
  status: z.object({
    name: z.string(),
    statusCategory: z.object({
      key: z.string(),
    }),
  }),
  assignee: z.object({
    displayName: z.string(),
    accountId: z.string(),
  }).nullable(),
  reporter: z.object({
    displayName: z.string(),
    accountId: z.string(),
  }),
  priority: z.object({
    name: z.string(),
  }),
  issueType: z.object({
    name: z.string(),
  }),
  project: z.object({
    key: z.string(),
    name: z.string(),
  }),
  created: z.string(),
  updated: z.string(),
  components: z.array(z.object({
    name: z.string(),
  })),
  fixVersions: z.array(z.object({
    name: z.string(),
  })),
  customfield_10020: z.array(z.object({
    name: z.string(),
  })).nullable(), // Sprint field
  subtasks: z.array(z.object({
    key: z.string(),
    summary: z.string(),
    status: z.object({
      name: z.string(),
    }),
  })),
  comment: z.object({
    comments: z.array(z.object({
      author: z.object({
        displayName: z.string(),
        accountId: z.string(),
      }),
      body: z.string(),
      created: z.string(),
    })),
  }),
});

export const jiraSearchResultSchema = z.object({
  issues: z.array(jiraIssueSchema),
  total: z.number(),
  startAt: z.number(),
  maxResults: z.number(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertJiraCredentials = z.infer<typeof insertJiraCredentialsSchema>;
export type JiraCredentials = typeof jiraCredentials.$inferSelect;
export type JiraIssue = z.infer<typeof jiraIssueSchema>;
export type JiraSearchResult = z.infer<typeof jiraSearchResultSchema>;
