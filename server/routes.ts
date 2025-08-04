import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCodeSnippetSchema, insertExecutionResultSchema, supportedLanguages } from "@shared/schema";
import { spawn } from "child_process";
import { writeFile, unlink, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Code snippets routes
  app.get("/api/snippets", async (req, res) => {
    try {
      const snippets = await storage.getAllCodeSnippets();
      res.json(snippets);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch code snippets" });
    }
  });

  app.get("/api/snippets/:id", async (req, res) => {
    try {
      const snippet = await storage.getCodeSnippet(req.params.id);
      if (!snippet) {
        return res.status(404).json({ message: "Code snippet not found" });
      }
      res.json(snippet);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch code snippet" });
    }
  });

  app.post("/api/snippets", async (req, res) => {
    try {
      const validated = insertCodeSnippetSchema.parse(req.body);
      const snippet = await storage.createCodeSnippet(validated);
      res.status(201).json(snippet);
    } catch (error) {
      res.status(400).json({ message: "Invalid code snippet data" });
    }
  });

  app.put("/api/snippets/:id", async (req, res) => {
    try {
      const validated = insertCodeSnippetSchema.partial().parse(req.body);
      const snippet = await storage.updateCodeSnippet(req.params.id, validated);
      if (!snippet) {
        return res.status(404).json({ message: "Code snippet not found" });
      }
      res.json(snippet);
    } catch (error) {
      res.status(400).json({ message: "Invalid code snippet data" });
    }
  });

  app.delete("/api/snippets/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCodeSnippet(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Code snippet not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete code snippet" });
    }
  });

  // Code execution route
  app.post("/api/execute", async (req, res) => {
    try {
      const { code, language, input } = req.body;
      
      if (!supportedLanguages.includes(language)) {
        return res.status(400).json({ message: "Unsupported language" });
      }

      if (!code || typeof code !== "string") {
        return res.status(400).json({ message: "Code is required" });
      }

      const result = await executeCode(code, language, input || "");
      
      // Store execution result
      await storage.createExecutionResult({
        code,
        language,
        input: input || "",
        output: result.output,
        error: result.error,
        executionTime: result.executionTime,
      });

      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Code execution failed", error: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Execution history route
  app.get("/api/execution-history", async (req, res) => {
    try {
      const history = await storage.getExecutionHistory();
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch execution history" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function executeCode(code: string, language: string, input: string): Promise<{
  output: string;
  error: string | null;
  executionTime: string;
}> {
  const startTime = Date.now();
  const tempDir = path.join(process.cwd(), "temp");
  
  // Ensure temp directory exists
  if (!existsSync(tempDir)) {
    await mkdir(tempDir, { recursive: true });
  }

  const fileId = randomUUID();
  let fileName: string;
  let command: string;
  let args: string[];

  switch (language) {
    case "python":
      fileName = `${fileId}.py`;
      command = "python3";
      args = [path.join(tempDir, fileName)];
      break;
    case "javascript":
      fileName = `${fileId}.js`;
      command = "node";
      args = [path.join(tempDir, fileName)];
      break;
    case "java":
      fileName = `${fileId}.java`;
      // Extract class name from code
      const classMatch = code.match(/class\s+(\w+)/);
      const className = classMatch ? classMatch[1] : "Main";
      fileName = `${className}.java`;
      command = "java";
      args = ["-cp", tempDir, className];
      break;
    case "cpp":
      fileName = `${fileId}.cpp`;
      command = "g++";
      args = ["-o", path.join(tempDir, `${fileId}.out`), path.join(tempDir, fileName)];
      break;
    default:
      throw new Error(`Unsupported language: ${language}`);
  }

  const filePath = path.join(tempDir, fileName);

  try {
    // Write code to file
    await writeFile(filePath, code);

    // For C++, compile first
    if (language === "cpp") {
      await new Promise((resolve, reject) => {
        const compileProcess = spawn(command, args);
        compileProcess.on("close", (code) => {
          if (code === 0) resolve(null);
          else reject(new Error("Compilation failed"));
        });
      });
      command = path.join(tempDir, `${fileId}.out`);
      args = [];
    }

    // For Java, compile first
    if (language === "java") {
      await new Promise((resolve, reject) => {
        const compileProcess = spawn("javac", [filePath]);
        compileProcess.on("close", (code) => {
          if (code === 0) resolve(null);
          else reject(new Error("Compilation failed"));
        });
      });
    }

    // Execute the code
    return new Promise((resolve) => {
      const process = spawn(command, args);
      let output = "";
      let error = "";

      process.stdout.on("data", (data) => {
        output += data.toString();
      });

      process.stderr.on("data", (data) => {
        error += data.toString();
      });

      // Send input if provided
      if (input) {
        process.stdin.write(input);
        process.stdin.end();
      }

      process.on("close", () => {
        const endTime = Date.now();
        const executionTime = `${endTime - startTime}ms`;
        
        // Clean up temp files
        unlink(filePath).catch(() => {});
        if (language === "cpp") {
          unlink(path.join(tempDir, `${fileId}.out`)).catch(() => {});
        }
        if (language === "java") {
          const classMatch = code.match(/class\s+(\w+)/);
          const className = classMatch ? classMatch[1] : "Main";
          unlink(path.join(tempDir, `${className}.class`)).catch(() => {});
        }

        resolve({
          output: output.trim(),
          error: error.trim() || null,
          executionTime,
        });
      });

      // Set timeout for execution (10 seconds)
      setTimeout(() => {
        process.kill();
        resolve({
          output: "",
          error: "Execution timeout (10 seconds)",
          executionTime: "timeout",
        });
      }, 10000);
    });
  } catch (error) {
    // Clean up on error
    unlink(filePath).catch(() => {});
    throw error;
  }
}
