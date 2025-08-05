import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { JiraIssue } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface IssueDetailsProps {
  issue: JiraIssue | null;
}

export default function IssueDetails({ issue }: IssueDetailsProps) {
  if (!issue) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-gray-500">
          <i className="fas fa-file-alt text-4xl mb-2 opacity-50"></i>
          <p>Select an issue to view details</p>
        </CardContent>
      </Card>
    );
  }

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
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
      case "lowest":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSubtaskStatusIcon = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes("done") || statusLower.includes("closed")) {
      return <i className="fas fa-check text-white text-xs"></i>;
    } else if (statusLower.includes("progress")) {
      return <i className="fas fa-minus text-white text-xs"></i>;
    }
    return null;
  };

  const getSubtaskStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower.includes("done") || statusLower.includes("closed")) {
      return "border-green-500 bg-green-500";
    } else if (statusLower.includes("progress")) {
      return "border-yellow-500 bg-yellow-500";
    }
    return "border-gray-400";
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const sprintInfo = issue.customfield_10020 && issue.customfield_10020.length > 0 
    ? issue.customfield_10020[0].name 
    : "No sprint";

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-lg font-medium text-primary">{issue.key}</span>
              <Badge className={getStatusColor(issue.status.statusCategory.key)}>
                {issue.status.name}
              </Badge>
              <Badge className={getPriorityColor(issue.priority.name)}>
                {issue.priority.name} Priority
              </Badge>
            </div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">{issue.summary}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Assignee:</span>
                <p className="font-medium">{issue.assignee?.displayName || "Unassigned"}</p>
              </div>
              <div>
                <span className="text-gray-500">Reporter:</span>
                <p className="font-medium">{issue.reporter.displayName}</p>
              </div>
              <div>
                <span className="text-gray-500">Sprint:</span>
                <p className="font-medium">{sprintInfo}</p>
              </div>
              <div>
                <span className="text-gray-500">Type:</span>
                <p className="font-medium">{issue.issueType.name}</p>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Description */}
        {issue.description && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Description</h3>
            <div className="prose max-w-none text-sm text-gray-700 bg-gray-50 p-4 rounded-md">
              <div dangerouslySetInnerHTML={{ __html: issue.description.replace(/\n/g, '<br>') }} />
            </div>
          </div>
        )}
        
        {/* Subtasks */}
        {issue.subtasks && issue.subtasks.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Subtasks</h3>
            <div className="space-y-2">
              {issue.subtasks.map((subtask) => (
                <div key={subtask.key} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-md">
                  <div className="flex-shrink-0">
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${getSubtaskStatusColor(subtask.status.name)}`}>
                      {getSubtaskStatusIcon(subtask.status.name)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-primary">{subtask.key}</span>
                      <span className="text-sm text-gray-900">{subtask.summary}</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">{subtask.status.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Comments */}
        {issue.comment.comments.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Comments</h3>
            <div className="space-y-4">
              {issue.comment.comments.map((comment, index) => (
                <div key={index} className="flex space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-white text-xs">
                      {getInitials(comment.author.displayName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">{comment.author.displayName}</span>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(comment.created), { addSuffix: true })}
                      </span>
                    </div>
                    <div className="text-sm text-gray-700">
                      <div dangerouslySetInnerHTML={{ __html: comment.body.replace(/\n/g, '<br>') }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
