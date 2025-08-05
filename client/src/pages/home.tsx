import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import LoginModal from "@/components/login-modal";
import SearchSection from "@/components/search-section";
import IssueList from "@/components/issue-list";
import IssueDetails from "@/components/issue-details";
import LoadingOverlay from "@/components/loading-overlay";
import { JiraIssue } from "@shared/schema";

export default function Home() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [domain, setDomain] = useState<string>("");
  const [searchResults, setSearchResults] = useState<JiraIssue[]>([]);
  const [selectedIssue, setSelectedIssue] = useState<JiraIssue | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const handleLoginSuccess = (credentials: { userId: string; domain: string }) => {
    setUserId(credentials.userId);
    setDomain(credentials.domain);
    setShowLoginModal(false);
  };

  const handleSearch = (results: JiraIssue[]) => {
    setSearchResults(results);
    if (results.length > 0) {
      setSelectedIssue(results[0]);
    }
  };

  const handleSelectIssue = (issue: JiraIssue) => {
    setSelectedIssue(issue);
  };

  const isConnected = !!userId;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <i className="fas fa-tasks text-primary text-2xl"></i>
                <h1 className="text-xl font-medium text-gray-900">Jira Desktop Client</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {isConnected && (
                <div className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Connected to {domain}</span>
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLoginModal(true)}
                className="text-gray-500 hover:text-gray-700"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {!isConnected ? (
          <div className="text-center py-12">
            <i className="fas fa-tasks text-6xl text-gray-300 mb-4"></i>
            <h2 className="text-2xl font-medium text-gray-900 mb-2">Welcome to Jira Desktop Client</h2>
            <p className="text-gray-600 mb-6">Connect to your Jira instance to get started</p>
            <Button onClick={() => setShowLoginModal(true)} className="bg-primary hover:bg-blue-700">
              Connect to Jira
            </Button>
          </div>
        ) : (
          <>
            <SearchSection 
              userId={userId} 
              onSearch={handleSearch}
              setIsLoading={setIsLoading}
              setLoadingMessage={setLoadingMessage}
            />
            
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <div className="xl:col-span-1">
                <IssueList 
                  issues={searchResults}
                  selectedIssue={selectedIssue}
                  onSelectIssue={handleSelectIssue}
                />
              </div>
              
              <div className="xl:col-span-2">
                <IssueDetails issue={selectedIssue} />
              </div>
            </div>
          </>
        )}
      </div>

      <LoginModal
        open={showLoginModal}
        onOpenChange={setShowLoginModal}
        onSuccess={handleLoginSuccess}
      />

      <LoadingOverlay isLoading={isLoading} message={loadingMessage} />
    </div>
  );
}
