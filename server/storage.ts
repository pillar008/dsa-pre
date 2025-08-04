import { type CodeSnippet, type InsertCodeSnippet, type ExecutionResult, type InsertExecutionResult } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Code snippets
  getCodeSnippet(id: string): Promise<CodeSnippet | undefined>;
  getAllCodeSnippets(): Promise<CodeSnippet[]>;
  createCodeSnippet(snippet: InsertCodeSnippet): Promise<CodeSnippet>;
  updateCodeSnippet(id: string, snippet: Partial<InsertCodeSnippet>): Promise<CodeSnippet | undefined>;
  deleteCodeSnippet(id: string): Promise<boolean>;

  // Execution results
  createExecutionResult(result: InsertExecutionResult): Promise<ExecutionResult>;
  getExecutionHistory(): Promise<ExecutionResult[]>;
}

export class MemStorage implements IStorage {
  private codeSnippets: Map<string, CodeSnippet>;
  private executionResults: Map<string, ExecutionResult>;

  constructor() {
    this.codeSnippets = new Map();
    this.executionResults = new Map();
    
    // Add some default snippets
    this.seedDefaultSnippets();
  }

  private async seedDefaultSnippets() {
    const pythonSnippet: CodeSnippet = {
      id: randomUUID(),
      name: "Two Sum",
      language: "python",
      problemStatement: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
      code: `# Two Sum Problem
def two_sum(nums, target):
    """
    Given an array of integers nums and an integer target,
    return indices of the two numbers such that they add up to target.
    """
    hash_map = {}
    
    for i, num in enumerate(nums):
        complement = target - num
        if complement in hash_map:
            return [hash_map[complement], i]
        hash_map[num] = i
    
    return []

# Test the function
nums = [2, 7, 11, 15]
target = 9
result = two_sum(nums, target)
print(f"Indices: {result}")
if result:
    print(f"Values: [{nums[result[0]]}, {nums[result[1]]}]")`,
      createdAt: new Date(),
    };
    
    this.codeSnippets.set(pythonSnippet.id, pythonSnippet);
  }

  async getCodeSnippet(id: string): Promise<CodeSnippet | undefined> {
    return this.codeSnippets.get(id);
  }

  async getAllCodeSnippets(): Promise<CodeSnippet[]> {
    return Array.from(this.codeSnippets.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async createCodeSnippet(insertSnippet: InsertCodeSnippet): Promise<CodeSnippet> {
    const id = randomUUID();
    const snippet: CodeSnippet = {
      ...insertSnippet,
      problemStatement: insertSnippet.problemStatement || null,
      id,
      createdAt: new Date(),
    };
    this.codeSnippets.set(id, snippet);
    return snippet;
  }

  async updateCodeSnippet(id: string, updateData: Partial<InsertCodeSnippet>): Promise<CodeSnippet | undefined> {
    const existing = this.codeSnippets.get(id);
    if (!existing) return undefined;

    const updated: CodeSnippet = {
      ...existing,
      ...updateData,
    };
    this.codeSnippets.set(id, updated);
    return updated;
  }

  async deleteCodeSnippet(id: string): Promise<boolean> {
    return this.codeSnippets.delete(id);
  }

  async createExecutionResult(insertResult: InsertExecutionResult): Promise<ExecutionResult> {
    const id = randomUUID();
    const result: ExecutionResult = {
      ...insertResult,
      input: insertResult.input || null,
      output: insertResult.output || null,
      error: insertResult.error || null,
      executionTime: insertResult.executionTime || null,
      id,
      createdAt: new Date(),
    };
    this.executionResults.set(id, result);
    return result;
  }

  async getExecutionHistory(): Promise<ExecutionResult[]> {
    return Array.from(this.executionResults.values()).sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }
}

export const storage = new MemStorage();
