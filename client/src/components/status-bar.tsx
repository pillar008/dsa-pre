import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useState } from "react";

interface StatusBarProps {
  sessionTime: string;
  problemsSolved: number;
  lastSaved: string;
  serverStatus: string;
}

export function StatusBar({ sessionTime, problemsSolved, lastSaved, serverStatus }: StatusBarProps) {
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    setIsDark(!isDark);
    // Theme toggle would be implemented here
  };

  return (
    <footer className="bg-dark-300 border-t border-gray-700 px-4 py-2 text-xs text-gray-400 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <span>Ready</span>
        <span>• Server: {serverStatus}</span>
        <span>• Last saved: {lastSaved}</span>
      </div>
      
      <div className="flex items-center gap-4">
        <span>
          Problems solved: <span className="text-accent-green font-medium">{problemsSolved}</span>
        </span>
        <span>Session time: {sessionTime}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="h-6 w-6 p-0 hover:text-white"
        >
          {isDark ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
        </Button>
      </div>
    </footer>
  );
}
