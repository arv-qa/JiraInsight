import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { JiraIssue } from "@shared/schema";

const quickSearchSchema = z.object({
  issueId: z.string().min(1, "Issue ID is required"),
});

const jqlSearchSchema = z.object({
  query: z.string().min(1, "JQL query is required"),
});

type QuickSearchForm = z.infer<typeof quickSearchSchema>;
type JqlSearchForm = z.infer<typeof jqlSearchSchema>;

interface SearchSectionProps {
  userId: string;
  onSearch: (results: JiraIssue[]) => void;
  setIsLoading: (loading: boolean) => void;
  setLoadingMessage: (message: string) => void;
}

export default function SearchSection({ userId, onSearch, setIsLoading, setLoadingMessage }: SearchSectionProps) {
  const { toast } = useToast();
  
  const quickSearchForm = useForm<QuickSearchForm>({
    resolver: zodResolver(quickSearchSchema),
    defaultValues: { issueId: "" },
  });

  const jqlSearchForm = useForm<JqlSearchForm>({
    resolver: zodResolver(jqlSearchSchema),
    defaultValues: { query: "" },
  });

  const quickSearchMutation = useMutation({
    mutationFn: async (issueId: string) => {
      setIsLoading(true);
      setLoadingMessage("Fetching issue details...");
      const response = await apiRequest("GET", `/api/jira/issue/${issueId}?userId=${userId}`);
      return response.json();
    },
    onSuccess: (issue: JiraIssue) => {
      onSearch([issue]);
      quickSearchForm.reset();
      setIsLoading(false);
    },
    onError: (error: any) => {
      setIsLoading(false);
      toast({
        title: "Search failed",
        description: error.message || "Could not fetch issue",
        variant: "destructive",
      });
    },
  });

  const jqlSearchMutation = useMutation({
    mutationFn: async (jql: string) => {
      setIsLoading(true);
      setLoadingMessage("Executing JQL query...");
      const response = await apiRequest("POST", "/api/jira/search", { jql, userId });
      return response.json();
    },
    onSuccess: (result: { issues: JiraIssue[] }) => {
      onSearch(result.issues);
      jqlSearchForm.reset();
      setIsLoading(false);
    },
    onError: (error: any) => {
      setIsLoading(false);
      toast({
        title: "Search failed",
        description: error.message || "Could not execute JQL query",
        variant: "destructive",
      });
    },
  });

  const onQuickSearch = (data: QuickSearchForm) => {
    quickSearchMutation.mutate(data.issueId);
  };

  const onJqlSearch = (data: JqlSearchForm) => {
    jqlSearchMutation.mutate(data.query);
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Search className="text-primary" />
          <h2 className="text-lg font-medium text-gray-900">Search Issues</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Issue Lookup */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Issue Lookup</h3>
            <form onSubmit={quickSearchForm.handleSubmit(onQuickSearch)} className="flex space-x-2">
              <Input 
                placeholder="JIRA-1234" 
                {...quickSearchForm.register("issueId")}
                className="flex-1"
              />
              <Button 
                type="submit"
                disabled={quickSearchMutation.isPending}
                className="bg-primary hover:bg-blue-700"
              >
                <Search className="h-4 w-4" />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-1">Enter a Jira issue key (e.g., PROJ-123)</p>
            {quickSearchForm.formState.errors.issueId && (
              <p className="text-xs text-red-600 mt-1">{quickSearchForm.formState.errors.issueId.message}</p>
            )}
          </div>
          
          {/* JQL Query */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">JQL Query</h3>
            <form onSubmit={jqlSearchForm.handleSubmit(onJqlSearch)} className="flex space-x-2">
              <Input 
                placeholder='project = "TEST" AND status = "In Progress"'
                {...jqlSearchForm.register("query")}
                className="flex-1"
              />
              <Button 
                type="submit"
                disabled={jqlSearchMutation.isPending}
                variant="secondary"
                className="bg-gray-600 hover:bg-gray-700 text-white"
              >
                <Play className="h-4 w-4" />
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-1">
              <a 
                href="https://support.atlassian.com/jira-software-cloud/docs/use-advanced-search-with-jira-query-language-jql/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                JQL syntax help
              </a>
            </p>
            {jqlSearchForm.formState.errors.query && (
              <p className="text-xs text-red-600 mt-1">{jqlSearchForm.formState.errors.query.message}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
