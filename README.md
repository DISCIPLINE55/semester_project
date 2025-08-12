# Fashion Forge Suite

**Professional Fashion Business Management System**

A comprehensive, installable Progressive Web App (PWA) for managing fashion business operations including inventory, orders, customers, and analytics.

## Features

- 📱 **Progressive Web App (PWA)** - Installable on all devices
- 🔒 **Offline Functionality** - Works without internet connection
- 👥 **Customer Management** - Track customer relationships and orders
- 📦 **Inventory Management** - Real-time stock tracking with status indicators
- 🛒 **Order Processing** - Complete order management system
- 📊 **Analytics Dashboard** - Business insights and reporting
- 🌐 **Multi-Platform** - Works on desktop, tablet, and mobile devices
- 🎨 **Modern UI** - Beautiful, responsive design with dark/light mode

## Installation

### Prerequisites

- Node.js 18+ and npm
- MySQL database

### Frontend Setup

```sh
# Clone the repository
git clone <repository-url>
cd fashion-forge-suite

# Install dependencies
npm install

# Start development server
npm run dev
```

### Backend Setup

```sh
# Navigate to backend directory
cd backend-setup

# Install backend dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
node init-db.js

# Add sample data (optional)
node add-sample-data.js

# Start backend server
node server.js
```

## Technology Stack

### Frontend
- **Vite** - Lightning fast build tool
- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality component library
- **PWA** - Offline functionality and installability

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MySQL** - Relational database
- **Sequelize** - Database ORM
- **JWT** - Authentication

## PWA Features

- **Installable** - Add to home screen on any device
- **Offline Support** - Cached resources work without internet
- **Background Sync** - Sync data when connection is restored
- **Push Notifications** - Stay updated on important events
- **App Shortcuts** - Quick access to key features

## Deployment

### Production Build

```sh
# Build for production
npm run build

# Preview production build
npm run preview
```

### Deploy to Web Server

1. Build the application using `npm run build`
2. Upload the `dist` folder contents to your web server
3. Configure your web server to serve the app
4. Set up the backend API on your server
5. Update API endpoints in the frontend configuration
