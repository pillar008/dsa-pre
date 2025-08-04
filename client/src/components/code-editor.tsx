import { useEffect, useRef } from "react";
import * as monaco from "monaco-editor";
import { type SupportedLanguage } from "@shared/schema";

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  language: SupportedLanguage;
  fileName: string;
}

export function CodeEditor({ code, onChange, language, fileName }: CodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Monaco editor language mapping
    const getMonacoLanguage = (lang: SupportedLanguage) => {
      switch (lang) {
        case "python": return "python";
        case "javascript": return "javascript";
        case "java": return "java";
        case "cpp": return "cpp";
        default: return "plaintext";
      }
    };

    // Create editor
    editorRef.current = monaco.editor.create(containerRef.current, {
      value: code,
      language: getMonacoLanguage(language),
      theme: "vs-dark",
      fontSize: 14,
      fontFamily: "Fira Code, monospace",
      minimap: { enabled: false },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      insertSpaces: true,
      wordWrap: "on",
      lineNumbers: "on",
      glyphMargin: false,
      folding: true,
      lineDecorationsWidth: 10,
      lineNumbersMinChars: 3,
      renderWhitespace: "selection",
    });

    // Handle content changes
    const disposable = editorRef.current.onDidChangeModelContent(() => {
      if (editorRef.current) {
        onChange(editorRef.current.getValue());
      }
    });

    return () => {
      disposable.dispose();
      if (editorRef.current) {
        editorRef.current.dispose();
      }
    };
  }, []);

  // Update language when it changes
  useEffect(() => {
    if (editorRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        const getMonacoLanguage = (lang: SupportedLanguage) => {
          switch (lang) {
            case "python": return "python";
            case "javascript": return "javascript";
            case "java": return "java";
            case "cpp": return "cpp";
            default: return "plaintext";
          }
        };
        monaco.editor.setModelLanguage(model, getMonacoLanguage(language));
      }
    }
  }, [language]);

  // Update code when it changes externally
  useEffect(() => {
    if (editorRef.current && editorRef.current.getValue() !== code) {
      editorRef.current.setValue(code);
    }
  }, [code]);

  return (
    <div className="flex-1 bg-dark-300 flex flex-col">
      <div className="bg-dark-200 px-4 py-2 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-accent-green rounded-full"></div>
          <span className="text-sm font-medium">{fileName}</span>
          <span className="text-xs text-gray-500">• Modified</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>UTF-8</span>
        </div>
      </div>
      
      <div ref={containerRef} className="flex-1" />
    </div>
  );
}
