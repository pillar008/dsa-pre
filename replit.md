# Overview

This is a Data Structures and Algorithms (DSA) preparation platform built as a full-stack web application. The platform provides an integrated development environment for coding practice with support for multiple programming languages (Python, JavaScript, Java, C++). It features a Monaco-based code editor, execution environment, test case management, and code snippet storage functionality.

The application follows a monorepo structure with a React frontend, Express.js backend, and shared TypeScript schemas. It's designed to help users practice coding problems with features like syntax highlighting, code execution, input/output testing, and progress tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme variables optimized for coding environments
- **State Management**: TanStack Query for server state management, React hooks for local state
- **Code Editor**: Monaco Editor integration with syntax highlighting for multiple languages
- **Routing**: Wouter for lightweight client-side routing

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL as the target database
- **Code Execution**: Child process spawning for secure code execution in sandboxed environments
- **API Design**: RESTful endpoints for code snippets and execution results
- **Storage Layer**: Abstracted storage interface with in-memory implementation for development
- **Session Management**: Express sessions with PostgreSQL session store

## Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Tables**: 
  - `code_snippets`: Stores user code with metadata (name, language, creation time)
  - `execution_results`: Stores execution history with input/output and performance metrics
- **Development Storage**: In-memory storage with pre-seeded example problems

## Authentication and Authorization
- **Session-based**: Express sessions with secure cookie configuration
- **Storage**: PostgreSQL session store using connect-pg-simple
- **Security**: CSRF protection and secure session management

## Code Execution System
- **Multi-language Support**: Python 3.9, Node.js 18, Java 17, C++ 17
- **Execution Model**: Temporary file creation and cleanup with child process spawning
- **Security**: Process isolation and execution timeouts
- **Input/Output**: Support for custom input data and test case validation
- **Performance Tracking**: Execution time measurement and error handling

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production
- **Connection**: @neondatabase/serverless for optimized database connections

## UI and Styling
- **Shadcn/ui**: Component library with Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Icon library for consistent UI elements
- **Monaco Editor**: VSCode-based code editor with language support

## Development Tools
- **Vite**: Fast build tool with HMR and TypeScript support
- **Drizzle Kit**: Database toolkit for schema management and migrations
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution engine for development

## Query and Form Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form validation and management
- **Zod**: Runtime type validation and schema validation

## Session and Security
- **Express Session**: Session middleware with PostgreSQL storage
- **Connect-pg-simple**: PostgreSQL session store adapter
- **CORS**: Cross-origin resource sharing configuration

## Code Execution Dependencies
- **Child Process**: Node.js child_process for code execution
- **File System**: fs/promises for temporary file management
- **Crypto**: UUID generation for unique identifiers