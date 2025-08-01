import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, boolean, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table with enhanced security
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("user"), // admin, user, viewer
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const projects = pgTable("projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("planning"), // planning, development, testing, completed
  progress: integer("progress").default(0), // 0-100
  ownerId: varchar("owner_id").references(() => users.id),
  teamMembers: jsonb("team_members").$type<string[]>().default([]),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  // Collaboration features
  sharedWith: jsonb("shared_with").$type<Array<{userId: string; permission: 'view' | 'edit' | 'admin'}>>().default(sql`'[]'::jsonb`),
  isPublic: boolean("is_public").default(false),
  shareToken: varchar("share_token").unique(),
  version: integer("version").notNull().default(1),
  lastModifiedBy: varchar("last_modified_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"), // pending, in-progress, completed
  priority: text("priority").default("medium"), // low, medium, high, urgent
  projectId: varchar("project_id").references(() => projects.id),
  assigneeId: varchar("assignee_id").references(() => users.id),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProjectSchema = createInsertSchema(projects).pick({
  title: true,
  description: true,
  status: true,
  progress: true,
  startDate: true,
  endDate: true,
});

export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  status: true,
  priority: true,
  projectId: true,
  assigneeId: true,
  dueDate: true,
});

// Audit log table for tracking important actions
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(), // CREATE, UPDATE, DELETE, LOGIN, LOGOUT, etc.
  resource: text("resource").notNull(), // projects, tasks, users, etc.
  resourceId: varchar("resource_id"),
  details: jsonb("details").$type<Record<string, any>>(),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Security events table for monitoring
export const securityEvents = pgTable("security_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(), // FAILED_LOGIN, ACCOUNT_LOCKED, SUSPICIOUS_ACTIVITY, etc.
  userId: varchar("user_id").references(() => users.id),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  details: jsonb("details").$type<Record<string, any>>(),
  severity: text("severity").notNull().default("medium"), // low, medium, high, critical
  resolved: boolean("resolved").notNull().default(false),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Collaboration features tables

// Real-time user presence tracking
export const userPresence = pgTable("user_presence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  projectId: varchar("project_id").references(() => projects.id),
  pageUrl: text("page_url"),
  isActive: boolean("is_active").notNull().default(true),
  lastSeen: timestamp("last_seen").defaultNow(),
  socketId: varchar("socket_id"),
});

// Project version history
export const projectVersions = pgTable("project_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  version: integer("version").notNull(),
  data: jsonb("data").notNull(), // Full project data snapshot
  changeDescription: text("change_description"),
  changedBy: varchar("changed_by").notNull().references(() => users.id),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Change log for detailed tracking
export const changeLog = pgTable("change_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  action: text("action").notNull(), // CREATE, UPDATE, DELETE, SHARE, etc.
  field: text("field"), // Which field was changed
  oldValue: text("old_value"),
  newValue: text("new_value"),
  description: text("description"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Team workspaces
export const workspaces = pgTable("workspaces", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  members: jsonb("members").$type<Array<{userId: string; role: 'admin' | 'member' | 'viewer'}>>().default(sql`'[]'::jsonb`),
  settings: jsonb("settings").$type<Record<string, any>>().default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Link workspaces to projects
export const workspaceProjects = pgTable("workspace_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workspaceId: varchar("workspace_id").notNull().references(() => workspaces.id),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  addedBy: varchar("added_by").notNull().references(() => users.id),
  addedAt: timestamp("added_at").defaultNow(),
});

// Shared links for external access
export const sharedLinks = pgTable("shared_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  token: varchar("token").notNull().unique(),
  projectId: varchar("project_id").notNull().references(() => projects.id),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  permission: text("permission").notNull().default("view"), // view, edit
  expiresAt: timestamp("expires_at"),
  password: varchar("password"), // Optional password protection
  maxUses: integer("max_uses"), // Optional usage limit
  currentUses: integer("current_uses").default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  projects: many(projects),
  tasks: many(tasks),
  auditLogs: many(auditLogs),
  securityEvents: many(securityEvents),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  assignee: one(users, {
    fields: [tasks.assigneeId],
    references: [users.id],
  }),
}));

// Collaboration relations
export const userPresenceRelations = relations(userPresence, ({ one }) => ({
  user: one(users, {
    fields: [userPresence.userId],
    references: [users.id],
  }),
  project: one(projects, {
    fields: [userPresence.projectId],
    references: [projects.id],
  }),
}));

export const projectVersionsRelations = relations(projectVersions, ({ one }) => ({
  project: one(projects, {
    fields: [projectVersions.projectId],
    references: [projects.id],
  }),
  changedBy: one(users, {
    fields: [projectVersions.changedBy],
    references: [users.id],
  }),
}));

export const changeLogRelations = relations(changeLog, ({ one }) => ({
  project: one(projects, {
    fields: [changeLog.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [changeLog.userId],
    references: [users.id],
  }),
}));

export const workspacesRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id],
  }),
  workspaceProjects: many(workspaceProjects),
}));

export const workspaceProjectsRelations = relations(workspaceProjects, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceProjects.workspaceId],
    references: [workspaces.id],
  }),
  project: one(projects, {
    fields: [workspaceProjects.projectId],
    references: [projects.id],
  }),
  addedBy: one(users, {
    fields: [workspaceProjects.addedBy],
    references: [users.id],
  }),
}));

export const sharedLinksRelations = relations(sharedLinks, ({ one }) => ({
  project: one(projects, {
    fields: [sharedLinks.projectId],
    references: [projects.id],
  }),
  createdBy: one(users, {
    fields: [sharedLinks.createdBy],
    references: [users.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export const securityEventsRelations = relations(securityEvents, ({ one }) => ({
  user: one(users, {
    fields: [securityEvents.userId],
    references: [users.id],
  }),
}));

// Updated schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  role: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).pick({
  action: true,
  resource: true,
  resourceId: true,
  details: true,
});

export const insertSecurityEventSchema = createInsertSchema(securityEvents).pick({
  eventType: true,
  details: true,
  severity: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type Task = typeof tasks.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type SecurityEvent = typeof securityEvents.$inferSelect;
export type InsertSecurityEvent = z.infer<typeof insertSecurityEventSchema>;

// Role and permission types
export type UserRole = 'admin' | 'user' | 'viewer';

export const ROLE_PERMISSIONS = {
  admin: ['read', 'write', 'delete', 'manage_users', 'view_audit_logs'],
  user: ['read', 'write'],
  viewer: ['read']
} as const;

export type Permission = typeof ROLE_PERMISSIONS[keyof typeof ROLE_PERMISSIONS][number];

// Collaboration types
export type UserPresence = typeof userPresence.$inferSelect;
export type InsertUserPresence = typeof userPresence.$inferInsert;
export type ProjectVersion = typeof projectVersions.$inferSelect;
export type InsertProjectVersion = typeof projectVersions.$inferInsert;
export type ChangeLogEntry = typeof changeLog.$inferSelect;
export type InsertChangeLogEntry = typeof changeLog.$inferInsert;
export type Workspace = typeof workspaces.$inferSelect;
export type InsertWorkspace = typeof workspaces.$inferInsert;
export type WorkspaceProject = typeof workspaceProjects.$inferSelect;
export type SharedLink = typeof sharedLinks.$inferSelect;
export type InsertSharedLink = typeof sharedLinks.$inferInsert;
