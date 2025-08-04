import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Save, FileText, FolderOpen, Loader2 } from "lucide-react";
import { type SupportedLanguage, type CodeSnippet } from "@shared/schema";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface HeaderProps {
  selectedLanguage: SupportedLanguage;
  onLanguageChange: (language: SupportedLanguage) => void;
  fileName: string;
  onNew: () => void;
  onSave: () => void;
  onRun: () => void;
  snippets: CodeSnippet[];
  onLoad: (snippet: CodeSnippet) => void;
  isExecuting: boolean;
  isSaving: boolean;
}

const languageDisplayNames = {
  python: "Python 3.9",
  javascript: "Node.js 18",
  java: "Java 17",
  cpp: "C++ 17"
};

export function Header({
  selectedLanguage,
  onLanguageChange,
  fileName,
  onNew,
  onSave,
  onRun,
  snippets,
  onLoad,
  isExecuting,
  isSaving
}: HeaderProps) {
  return (
    <header className="bg-dark-300 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-accent-blue" />
          DSA Prep
        </h1>
        
        <div className="flex items-center gap-2">
          <Select value={selectedLanguage} onValueChange={onLanguageChange}>
            <SelectTrigger className="w-32 bg-dark-100 border-gray-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="python">Python</SelectItem>
              <SelectItem value="javascript">JavaScript</SelectItem>
              <SelectItem value="java">Java</SelectItem>
              <SelectItem value="cpp">C++</SelectItem>
            </SelectContent>
          </Select>
          
          <span className="bg-gradient-to-r from-accent-blue to-blue-400 text-white px-2 py-1 rounded text-xs font-medium">
            {languageDisplayNames[selectedLanguage]}
          </span>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        {/* File Management */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onNew}
            className="bg-dark-100 hover:bg-dark-200 border-gray-600"
          >
            <FileText className="w-4 h-4 mr-1" />
            New
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="bg-dark-100 hover:bg-dark-200 border-gray-600"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-1" />
            )}
            Save
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-dark-100 hover:bg-dark-200 border-gray-600"
              >
                <FolderOpen className="w-4 h-4 mr-1" />
                Load
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-dark-200 border-gray-700">
              {snippets.length === 0 ? (
                <DropdownMenuItem disabled>No saved snippets</DropdownMenuItem>
              ) : (
                snippets.map((snippet) => (
                  <DropdownMenuItem
                    key={snippet.id}
                    onClick={() => onLoad(snippet)}
                    className="hover:bg-dark-100"
                  >
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{snippet.name}</span>
                      <span className="text-xs text-gray-400">{snippet.language}</span>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Execution Controls */}
        <div className="flex items-center gap-2">
          <Button
            onClick={onRun}
            disabled={isExecuting}
            className="bg-accent-green hover:bg-green-600 text-white font-medium"
          >
            {isExecuting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Play className="w-4 h-4 mr-2" />
            )}
            Run Code
          </Button>
          
          <div className="flex items-center gap-1 text-xs">
            <div className={`w-2 h-2 rounded-full ${isExecuting ? 'bg-orange-400' : 'bg-accent-green'}`} />
            <span>{isExecuting ? 'Running' : 'Ready'}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
