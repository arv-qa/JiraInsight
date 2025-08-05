import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";
import { JiraIssue } from "@shared/schema";

interface IssueListProps {
  issues: JiraIssue[];
  selectedIssue: JiraIssue | null;
  onSelectIssue: (issue: JiraIssue) => void;
}

export default function IssueList({ issues, selectedIssue, onSelectIssue }: IssueListProps) {
  const getStatusColor = (statusCategory: string) => {
    switch (statusCategory) {
      case "done":
        return "bg-green-500 text-white";
      case "indeterminate":
        return "bg-yellow-500 text-white";
      case "new":
        return "bg-gray-500 text-white";
      default:
        return "bg-blue-500 text-white";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
      case "highest":
        return "text-red-600";
      case "medium":
        return "text-yellow-600";
      case "low":
      case "lowest":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">Search Results</CardTitle>
          <span className="text-sm text-gray-500">{issues.length} issues found</span>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="max-h-96 overflow-y-auto">
          {issues.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <i className="fas fa-search text-4xl mb-2 opacity-50"></i>
              <p>No issues found. Try searching for an issue or using a JQL query.</p>
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.key}
                className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedIssue?.key === issue.key ? "bg-blue-50 border-blue-200" : ""
                }`}
                onClick={() => onSelectIssue(issue)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-primary">{issue.key}</span>
                      <Badge className={getStatusColor(issue.status.statusCategory.key)}>
                        {issue.status.name}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-900 font-medium mb-1 line-clamp-2">
                      {issue.summary}
                    </p>
                    <div className="flex items-center space-x-3 text-xs text-gray-500">
                      <span>{issue.assignee?.displayName || "Unassigned"}</span>
                      <span className={getPriorityColor(issue.priority.name)}>
                        {issue.priority.name}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
