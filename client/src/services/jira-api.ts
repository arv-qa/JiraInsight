import { apiRequest } from "@/lib/queryClient";
import { JiraIssue, JiraSearchResult, InsertJiraCredentials } from "@shared/schema";

export interface JiraCredentialsResponse {
  success: boolean;
  credentialsId: string;
  userId: string;
}

export const jiraApi = {
  async saveCredentials(credentials: InsertJiraCredentials): Promise<JiraCredentialsResponse> {
    const response = await apiRequest("POST", "/api/jira/credentials", credentials);
    return response.json();
  },

  async getIssue(issueKey: string, userId: string): Promise<JiraIssue> {
    const response = await apiRequest("GET", `/api/jira/issue/${issueKey}?userId=${userId}`);
    return response.json();
  },

  async searchIssues(jql: string, userId: string): Promise<JiraSearchResult> {
    const response = await apiRequest("POST", "/api/jira/search", { jql, userId });
    return response.json();
  },
};
