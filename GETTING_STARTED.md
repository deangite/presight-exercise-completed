This project is organized as a **monorepo** using **Lerna** to manage multiple TypeScript packages. The project structure follows a clean separation between frontend and backend components.

## Project Structure

```
presight-exercise/
├── client/                 # React frontend application
│   ├── src/               # Client source code
│   ├── package.json       # Client dependencies
│   ├── tsconfig.json      # Client TypeScript configuration
│   └── vite.config.ts     # Vite build configuration
├── server/                # Node.js backend server
│   ├── src/               # Server source code
│   ├── package.json       # Server dependencies
│   └── tsconfig.json      # Server TypeScript configuration
├── package.json           # Root workspace configuration
└── lerna.json             # Lerna monorepo configuration
```


## TypeScript Configuration

### Root Level
- **TypeScript Version**: 5.0.2
- **Target**: ES2020
- **Module System**: CommonJS (server) / ES Modules (client)

### Client (`/client`)
- **Framework**: React 19.1.0 with TypeScript
- **Build Tool**: Vite 5.0.0
- **Styling**: TailwindCSS 4.1.3
- **Virtual Scrolling**: @tanstack/react-virtual 3.0.0
- **Routing**: React Router 7.5.0
- **Real-time Communication**: Socket.io Client 4.8.1

### Server (`/server`)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express 5.1.0
- **Real-time Communication**: Socket.io 4.8.1
- **Mock Data**: @faker-js/faker 8.0.0
- **Development**: ts-node-dev for hot reloading

## Package Management

The project uses **npm** with **Lerna workspaces** for managing dependencies across multiple packages. Each workspace (client/server) has its own `package.json` with specific dependencies.

## How to Run the Project

### Prerequisites
- Node.js (version specified in `.nvmrc`)
- npm package manager

### Installation
```shell script
# Install root dependencies and bootstrap all workspaces
npm install
```


### Development Mode
```shell script
# Start both client and server in development mode
npm run dev
```


This command uses Lerna to concurrently run the `dev` script in both client and server workspaces:
- **Client**: Runs on Vite development server (typically http://localhost:5173)
- **Server**: Runs with ts-node-dev for hot reloading

### Production Mode
```shell script
# Start both client and server in production mode
npm start
```


### Individual Workspace Commands
```shell script
# Run client only
cd client && npm run dev

# Run server only  
cd server && npm run dev

# Build client for production
cd client && npm run build
```


## Key Features

The project implements three main use cases:
1. **Paginated Data with Virtual Scrolling** - Mock API serving filtered user data
2. **Stream Processing** - HTTP response streaming with character-by-character display
3. **WebSocket + WebWorker Integration** - Asynchronous request processing with real-time updates

Each component is built with TypeScript for type safety and better development experience.