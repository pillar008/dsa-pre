import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CodeEditor } from "@/components/code-editor";
import { ExecutionPanel } from "@/components/execution-panel";
import { Header } from "@/components/header";
import { StatusBar } from "@/components/status-bar";
import { apiRequest } from "@/lib/queryClient";
import { type CodeSnippet, type SupportedLanguage, type TestCase } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Editor() {
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>("python");
  const [currentCode, setCurrentCode] = useState("");
  const [currentSnippetId, setCurrentSnippetId] = useState<string | null>(null);
  const [fileName, setFileName] = useState("solution.py");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [executionTime, setExecutionTime] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [problemStatement, setProblemStatement] = useState("");
  const [sessionStartTime] = useState(Date.now());

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all snippets
  const { data: snippets = [] } = useQuery<CodeSnippet[]>({
    queryKey: ["/api/snippets"],
  });

  // Save snippet mutation
  const saveSnippetMutation = useMutation({
    mutationFn: async (data: { name: string; language: string; code: string; problemStatement?: string }) => {
      if (currentSnippetId) {
        return apiRequest("PUT", `/api/snippets/${currentSnippetId}`, data);
      } else {
        return apiRequest("POST", "/api/snippets", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/snippets"] });
      toast({ title: "Success", description: "Code snippet saved successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save code snippet", variant: "destructive" });
    },
  });

  // Execute code mutation
  const executeCodeMutation = useMutation({
    mutationFn: async (data: { code: string; language: string; input: string }) => {
      const response = await apiRequest("POST", "/api/execute", data);
      return response.json();
    },
    onSuccess: (result) => {
      setOutput(result.output || "");
      setError(result.error);
      setExecutionTime(result.executionTime);
      setIsExecuting(false);
    },
    onError: () => {
      setError("Execution failed");
      setIsExecuting(false);
      toast({ title: "Error", description: "Code execution failed", variant: "destructive" });
    },
  });

  // Language file extensions
  const getFileExtension = (lang: SupportedLanguage) => {
    switch (lang) {
      case "python": return ".py";
      case "javascript": return ".js";
      case "java": return ".java";
      case "cpp": return ".cpp";
      default: return ".txt";
    }
  };

  // Handle language change
  const handleLanguageChange = (language: SupportedLanguage) => {
    setSelectedLanguage(language);
    const baseFileName = fileName.split('.')[0];
    setFileName(`${baseFileName}${getFileExtension(language)}`);
  };

  // Handle file operations
  const handleNew = () => {
    setCurrentCode("");
    setCurrentSnippetId(null);
    setFileName(`solution${getFileExtension(selectedLanguage)}`);
    setProblemStatement("");
    setOutput("");
    setError(null);
    setExecutionTime(null);
  };

  const handleSave = () => {
    if (!currentCode.trim()) {
      toast({ title: "Warning", description: "Cannot save empty code", variant: "destructive" });
      return;
    }
    
    const name = fileName.split('.')[0] || "untitled";
    saveSnippetMutation.mutate({
      name,
      language: selectedLanguage,
      code: currentCode,
      problemStatement: problemStatement || undefined,
    });
  };

  const handleLoad = (snippet: CodeSnippet) => {
    setCurrentCode(snippet.code);
    setCurrentSnippetId(snippet.id);
    setSelectedLanguage(snippet.language as SupportedLanguage);
    setFileName(`${snippet.name}${getFileExtension(snippet.language as SupportedLanguage)}`);
    setProblemStatement(snippet.problemStatement || "");
    setOutput("");
    setError(null);
    setExecutionTime(null);
  };

  const handleRun = () => {
    if (!currentCode.trim()) {
      toast({ title: "Warning", description: "Cannot execute empty code", variant: "destructive" });
      return;
    }

    setIsExecuting(true);
    setError(null);
    setOutput("");
    setExecutionTime(null);
    
    executeCodeMutation.mutate({
      code: currentCode,
      language: selectedLanguage,
      input,
    });
  };

  // Initialize with first snippet if available
  useEffect(() => {
    if (snippets.length > 0 && !currentSnippetId) {
      handleLoad(snippets[0]);
    }
  }, [snippets]);

  // Session time calculation
  const getSessionTime = () => {
    const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
    const hours = Math.floor(elapsed / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="h-screen bg-dark-500 text-gray-200 flex flex-col">
      <Header
        selectedLanguage={selectedLanguage}
        onLanguageChange={handleLanguageChange}
        fileName={fileName}
        onNew={handleNew}
        onSave={handleSave}
        onRun={handleRun}
        snippets={snippets}
        onLoad={handleLoad}
        isExecuting={isExecuting}
        isSaving={saveSnippetMutation.isPending}
      />

      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex">
          <CodeEditor
            code={currentCode}
            onChange={setCurrentCode}
            language={selectedLanguage}
            fileName={fileName}
          />
          
          <div className="w-1 bg-gray-700 hover:bg-accent-blue cursor-ew-resize transition-colors" />
          
          <ExecutionPanel
            input={input}
            onInputChange={setInput}
            output={output}
            error={error}
            executionTime={executionTime}
            testCases={testCases}
            onTestCasesChange={setTestCases}
            problemStatement={problemStatement}
            onProblemStatementChange={setProblemStatement}
          />
        </div>
      </main>

      <StatusBar
        sessionTime={getSessionTime()}
        problemsSolved={42}
        lastSaved="Just now"
        serverStatus="Connected"
      />

      {/* Loading Overlay */}
      {isExecuting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-dark-200 rounded-lg p-6 flex items-center gap-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent-blue"></div>
            <span className="text-white">Executing code...</span>
          </div>
        </div>
      )}
    </div>
  );
}
