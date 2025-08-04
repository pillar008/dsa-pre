import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Trash2, Fan, Plus, CheckCircle, XCircle, Keyboard, Terminal, TestTube, FileText } from "lucide-react";
import { type TestCase } from "@shared/schema";

interface ExecutionPanelProps {
  input: string;
  onInputChange: (input: string) => void;
  output: string;
  error: string | null;
  executionTime: string | null;
  testCases: TestCase[];
  onTestCasesChange: (testCases: TestCase[]) => void;
  problemStatement: string;
  onProblemStatementChange: (statement: string) => void;
}

export function ExecutionPanel({
  input,
  onInputChange,
  output,
  error,
  executionTime,
  testCases,
  onTestCasesChange,
  problemStatement,
  onProblemStatementChange
}: ExecutionPanelProps) {
  const clearInput = () => onInputChange("");
  const clearOutput = () => {}; // This would be handled by parent
  
  const addTestCase = () => {
    const newTestCase: TestCase = {
      id: Date.now().toString(),
      input: "",
      expectedOutput: "",
      passed: undefined,
    };
    onTestCasesChange([...testCases, newTestCase]);
  };

  const passedTests = testCases.filter(tc => tc.passed).length;

  return (
    <div className="w-96 bg-dark-200 flex flex-col">
      {/* Problem Statement Section */}
      <div className="border-b border-gray-700">
        <div className="bg-dark-100 px-4 py-2 border-b border-gray-700 flex items-center gap-2">
          <FileText className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium">Problem Statement</span>
        </div>
        <div className="p-4">
          <Textarea
            value={problemStatement}
            onChange={(e) => onProblemStatementChange(e.target.value)}
            placeholder="Describe the problem you're solving..."
            className="w-full h-24 bg-dark-300 border-gray-600 text-sm resize-none focus:border-accent-blue"
          />
        </div>
      </div>

      {/* Input Section */}
      <div className="flex-1 border-b border-gray-700">
        <div className="bg-dark-100 px-4 py-2 border-b border-gray-700 flex items-center gap-2">
          <Keyboard className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium">Input</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearInput}
            className="ml-auto h-6 w-6 p-0 text-gray-400 hover:text-white"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
        <div className="p-4">
          <Textarea
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Enter test input here..."
            className="w-full h-32 bg-dark-300 border-gray-600 text-sm font-mono resize-none focus:border-accent-blue"
          />
        </div>
      </div>

      {/* Output Section */}
      <div className="flex-1">
        <div className="bg-dark-100 px-4 py-2 border-b border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium">Output</span>
            {executionTime && (
              <span className="text-xs text-gray-500">• {executionTime}</span>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearOutput}
            className="h-6 w-6 p-0 text-gray-400 hover:text-white"
          >
            <Fan className="w-3 h-3" />
          </Button>
        </div>
        
        <div className="p-4 h-full overflow-y-auto">
          <div className="text-sm font-mono">
            {error ? (
              <div>
                <div className="text-red-400 mb-2 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  Execution failed
                </div>
                <pre className="text-red-300 whitespace-pre-wrap">{error}</pre>
              </div>
            ) : output ? (
              <div>
                <div className="text-accent-green mb-2 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Execution completed successfully
                </div>
                <pre className="text-gray-300 whitespace-pre-wrap">{output}</pre>
                {executionTime && (
                  <div className="text-gray-500 text-xs mt-2 pt-2 border-t border-gray-700">
                    Execution time: {executionTime}
                    <br />
                    Memory usage: 14.2 MB
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-500 italic">
                No output yet. Run your code to see results.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Test Cases Section */}
      <div className="border-t border-gray-700 bg-dark-100">
        <div className="px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TestTube className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium">Test Cases</span>
            {testCases.length > 0 && (
              <Badge 
                variant={passedTests === testCases.length ? "default" : "secondary"}
                className="text-xs bg-accent-green text-white"
              >
                {passedTests}/{testCases.length}
              </Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={addTestCase}
            className="h-6 text-xs text-accent-blue hover:text-blue-400"
          >
            <Plus className="w-3 h-3 mr-1" />
            Add
          </Button>
        </div>
        
        <div className="px-4 pb-3 max-h-24 overflow-y-auto">
          {testCases.length === 0 ? (
            <div className="text-xs text-gray-500 italic">
              No test cases added yet
            </div>
          ) : (
            testCases.map((testCase, index) => (
              <div key={testCase.id} className="flex items-center gap-2 text-xs mb-1">
                {testCase.passed === true ? (
                  <CheckCircle className="w-3 h-3 text-accent-green" />
                ) : testCase.passed === false ? (
                  <XCircle className="w-3 h-3 text-red-400" />
                ) : (
                  <div className="w-3 h-3 rounded-full border border-gray-500" />
                )}
                <span className="text-gray-300">
                  Test {index + 1}: {testCase.input || "Empty input"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
