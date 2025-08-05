import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJiraCredentialsSchema, jiraIssueSchema, jiraSearchResultSchema } from "@shared/schema";
import axios from "axios";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Save Jira credentials
  app.post("/api/jira/credentials", async (req, res) => {
    try {
      const credentials = insertJiraCredentialsSchema.parse(req.body);
      
      // Test connection first
      const auth = Buffer.from(`${credentials.email}:${credentials.apiToken}`).toString('base64');
      const testUrl = `https://${credentials.domain}/rest/api/3/myself`;
      
      await axios.get(testUrl, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json',
        },
      });

      // Create a temporary user for demo purposes
      const user = await storage.createUser({ username: credentials.email, password: "temp" });
      const savedCredentials = await storage.saveJiraCredentials(user.id, credentials);
      
      res.json({ success: true, credentialsId: savedCredentials.id, userId: user.id });
    } catch (error: any) {
      console.error("Credentials validation error:", error.response?.data || error.message);
      res.status(400).json({ 
        success: false, 
        error: "Invalid credentials or connection failed",
        details: error.response?.data?.errorMessages || [error.message]
      });
    }
  });

  // Get issue by key
  app.get("/api/jira/issue/:key", async (req, res) => {
    try {
      const { key } = req.params;
      const { userId } = req.query;

      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      const credentials = await storage.getJiraCredentials(userId as string);
      if (!credentials) {
        return res.status(401).json({ error: "No Jira credentials found" });
      }

      const auth = Buffer.from(`${credentials.email}:${credentials.apiToken}`).toString('base64');
      const url = `https://${credentials.domain}/rest/api/3/issue/${key}`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json',
        },
        params: {
          expand: 'subtasks,comments'
        }
      });

      // Transform response to match our schema
      const issue = {
        key: response.data.key,
        summary: response.data.fields.summary,
        description: response.data.fields.description || "",
        status: {
          name: response.data.fields.status.name,
          statusCategory: {
            key: response.data.fields.status.statusCategory.key,
          },
        },
        assignee: response.data.fields.assignee ? {
          displayName: response.data.fields.assignee.displayName,
          accountId: response.data.fields.assignee.accountId,
        } : null,
        reporter: {
          displayName: response.data.fields.reporter.displayName,
          accountId: response.data.fields.reporter.accountId,
        },
        priority: {
          name: response.data.fields.priority?.name || "None",
        },
        issueType: {
          name: response.data.fields.issuetype.name,
        },
        project: {
          key: response.data.fields.project.key,
          name: response.data.fields.project.name,
        },
        created: response.data.fields.created,
        updated: response.data.fields.updated,
        components: response.data.fields.components || [],
        fixVersions: response.data.fields.fixVersions || [],
        customfield_10020: response.data.fields.customfield_10020 || null,
        subtasks: response.data.fields.subtasks?.map((subtask: any) => ({
          key: subtask.key,
          summary: subtask.fields.summary,
          status: {
            name: subtask.fields.status.name,
          },
        })) || [],
        comment: {
          comments: response.data.fields.comment?.comments?.map((comment: any) => ({
            author: {
              displayName: comment.author.displayName,
              accountId: comment.author.accountId,
            },
            body: comment.body,
            created: comment.created,
          })) || [],
        },
      };

      const validatedIssue = jiraIssueSchema.parse(issue);
      res.json(validatedIssue);
    } catch (error: any) {
      console.error("Issue fetch error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json({ 
        error: "Failed to fetch issue",
        details: error.response?.data?.errorMessages || [error.message]
      });
    }
  });

  // Search issues with JQL
  app.post("/api/jira/search", async (req, res) => {
    try {
      const { jql, userId } = req.body;

      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      const credentials = await storage.getJiraCredentials(userId as string);
      if (!credentials) {
        return res.status(401).json({ error: "No Jira credentials found" });
      }

      const auth = Buffer.from(`${credentials.email}:${credentials.apiToken}`).toString('base64');
      const url = `https://${credentials.domain}/rest/api/3/search`;
      
      const response = await axios.post(url, {
        jql,
        maxResults: 50,
        fields: [
          "summary", "status", "assignee", "reporter", "priority", "issuetype",
          "project", "created", "updated", "components", "fixVersions",
          "customfield_10020", "subtasks", "comment"
        ]
      }, {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
      });

      // Transform response to match our schema
      const searchResult = {
        issues: response.data.issues.map((issue: any) => ({
          key: issue.key,
          summary: issue.fields.summary,
          description: issue.fields.description || "",
          status: {
            name: issue.fields.status.name,
            statusCategory: {
              key: issue.fields.status.statusCategory.key,
            },
          },
          assignee: issue.fields.assignee ? {
            displayName: issue.fields.assignee.displayName,
            accountId: issue.fields.assignee.accountId,
          } : null,
          reporter: {
            displayName: issue.fields.reporter.displayName,
            accountId: issue.fields.reporter.accountId,
          },
          priority: {
            name: issue.fields.priority?.name || "None",
          },
          issueType: {
            name: issue.fields.issuetype.name,
          },
          project: {
            key: issue.fields.project.key,
            name: issue.fields.project.name,
          },
          created: issue.fields.created,
          updated: issue.fields.updated,
          components: issue.fields.components || [],
          fixVersions: issue.fields.fixVersions || [],
          customfield_10020: issue.fields.customfield_10020 || null,
          subtasks: issue.fields.subtasks?.map((subtask: any) => ({
            key: subtask.key,
            summary: subtask.fields.summary,
            status: {
              name: subtask.fields.status.name,
            },
          })) || [],
          comment: {
            comments: issue.fields.comment?.comments?.map((comment: any) => ({
              author: {
                displayName: comment.author.displayName,
                accountId: comment.author.accountId,
              },
              body: comment.body,
              created: comment.created,
            })) || [],
          },
        })),
        total: response.data.total,
        startAt: response.data.startAt,
        maxResults: response.data.maxResults,
      };

      const validatedResult = jiraSearchResultSchema.parse(searchResult);
      res.json(validatedResult);
    } catch (error: any) {
      console.error("Search error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json({ 
        error: "Failed to search issues",
        details: error.response?.data?.errorMessages || [error.message]
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
