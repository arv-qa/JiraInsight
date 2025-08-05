import { type User, type InsertUser, type JiraCredentials, type InsertJiraCredentials } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getJiraCredentials(userId: string): Promise<JiraCredentials | undefined>;
  saveJiraCredentials(userId: string, credentials: InsertJiraCredentials): Promise<JiraCredentials>;
  deleteJiraCredentials(userId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private jiraCredentials: Map<string, JiraCredentials>;

  constructor() {
    this.users = new Map();
    this.jiraCredentials = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getJiraCredentials(userId: string): Promise<JiraCredentials | undefined> {
    return Array.from(this.jiraCredentials.values()).find(
      (creds) => creds.userId === userId && creds.isActive
    );
  }

  async saveJiraCredentials(userId: string, credentials: InsertJiraCredentials): Promise<JiraCredentials> {
    // Deactivate existing credentials
    for (const [key, creds] of this.jiraCredentials.entries()) {
      if (creds.userId === userId) {
        this.jiraCredentials.set(key, { ...creds, isActive: false });
      }
    }

    const id = randomUUID();
    const newCredentials: JiraCredentials = {
      ...credentials,
      id,
      userId,
      isActive: true,
      createdAt: new Date(),
    };
    this.jiraCredentials.set(id, newCredentials);
    return newCredentials;
  }

  async deleteJiraCredentials(userId: string): Promise<void> {
    for (const [key, creds] of this.jiraCredentials.entries()) {
      if (creds.userId === userId) {
        this.jiraCredentials.delete(key);
      }
    }
  }
}

export const storage = new MemStorage();
