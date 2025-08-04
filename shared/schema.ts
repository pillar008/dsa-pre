import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const codeSnippets = pgTable("code_snippets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  language: text("language").notNull(),
  code: text("code").notNull(),
  problemStatement: text("problem_statement"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const executionResults = pgTable("execution_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull(),
  language: text("language").notNull(),
  input: text("input"),
  output: text("output"),
  error: text("error"),
  executionTime: text("execution_time"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCodeSnippetSchema = createInsertSchema(codeSnippets).omit({
  id: true,
  createdAt: true,
});

export const insertExecutionResultSchema = createInsertSchema(executionResults).omit({
  id: true,
  createdAt: true,
});

export type InsertCodeSnippet = z.infer<typeof insertCodeSnippetSchema>;
export type CodeSnippet = typeof codeSnippets.$inferSelect;
export type InsertExecutionResult = z.infer<typeof insertExecutionResultSchema>;
export type ExecutionResult = typeof executionResults.$inferSelect;

export const supportedLanguages = ["python", "javascript", "java", "cpp"] as const;
export type SupportedLanguage = typeof supportedLanguages[number];

export const testCaseSchema = z.object({
  id: z.string(),
  input: z.string(),
  expectedOutput: z.string().optional(),
  passed: z.boolean().optional(),
});

export type TestCase = z.infer<typeof testCaseSchema>;
