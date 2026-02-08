# Momentum - Productivity SaaS Application

A modern, full-featured productivity SaaS web application built with React, Tailwind CSS, and Appwrite. Manage tasks, upload files, track activity, and boost your productivity with a beautifully designed interface.

## 🌟 Features

### Core Modules

- **🔐 Authentication System**
  - User registration and login
  - Session management
  - Secure authentication via Appwrite

- **📊 Dashboard**
  - Real-time productivity metrics
  - Task completion rates
  - Activity overview
  - Quick action cards

- **✅ Task Management**
  - Create, read, update, delete (CRUD) tasks
  - Task status tracking (Pending, In Progress, Completed)
  - Priority levels (Low, Medium, High)
  - Advanced filtering and search
  - Toggle task completion status

- **📁 File Manager**
  - Upload files and documents
  - File preview and download
  - Delete file management
  - File type detection
  - Search functionality

- **📜 Activity Tracker**
  - Automatic activity logging
  - Grouped by date (Today, Yesterday, etc.)
  - Visual activity timeline
  - Action categorization

- **👤 User Profile**
  - Edit profile information
  - View account details
  - Account settings management

## 🎨 Design Features

- **Distinctive Aesthetic**: Custom design using Instrument Serif and Manrope fonts
- **Dark Theme**: Beautiful gradient backgrounds with glass-morphism effects
- **Smooth Animations**: Fade-in, slide-up, and scale animations
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Interactive UI**: Hover effects, transitions, and micro-interactions
- **Custom Color Palette**: Amber, indigo, and pink gradient accents

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Appwrite account and project

### Installation

1. **Clone or extract the project**
   ```bash
   cd momentum-productivity-saas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Appwrite**

   Open `src/appwrite/config.js` and update with your Appwrite credentials:

   ```javascript
   client
     .setEndpoint('https://cloud.appwrite.io/v1') // Your Appwrite Endpoint
     .setProject('YOUR_PROJECT_ID'); // Your project ID

   export const DATABASE_ID = 'YOUR_DATABASE_ID';
   export const TASKS_COLLECTION_ID = 'YOUR_TASKS_COLLECTION_ID';
   export const ACTIVITY_COLLECTION_ID = 'YOUR_ACTIVITY_COLLECTION_ID';
   export const BUCKET_ID = 'YOUR_BUCKET_ID';
   ```

4. **Set up Appwrite Backend**

   Create the following in your Appwrite console:

   **Database Collections:**

   a. **Tasks Collection** (`tasks`)
   - Attributes:
     - `userId` (string, required)
     - `title` (string, required)
     - `description` (string)
     - `status` (string) - values: pending, in-progress, completed
     - `priority` (string) - values: low, medium, high

   b. **Activity Collection** (`activity`)
   - Attributes:
     - `userId` (string, required)
     - `action` (string, required)
     - `taskTitle` (string)
     - `timestamp` (datetime, required)

   **Storage Bucket:**
   - Create a storage bucket for file uploads
   - Set appropriate permissions for authenticated users

   **Permissions:**
   - For both collections: Grant read/write access to authenticated users
   - For storage: Grant read/write access to authenticated users

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The app will open at `http://localhost:3000`

## 📦 Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist` folder.

## 🛠️ Tech Stack

- **Frontend Framework**: React 18
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **Backend**: Appwrite (BaaS)
- **Icons**: Lucide React
- **Build Tool**: Vite
- **Fonts**: Instrument Serif, Manrope

## 📁 Project Structure

```
momentum-productivity-saas/
├── src/
│   ├── appwrite/
│   │   └── config.js           # Appwrite configuration
│   ├── components/
│   │   └── Layout.jsx          # Main layout with sidebar
│   ├── pages/
│   │   ├── Login.jsx           # Login page
│   │   ├── Register.jsx        # Registration page
│   │   ├── Dashboard.jsx       # Dashboard with overview
│   │   ├── Tasks.jsx           # Task management
│   │   ├── Files.jsx           # File manager
│   │   ├── Activity.jsx        # Activity tracker
│   │   └── Profile.jsx         # User profile
│   ├── App.jsx                 # Main app component
│   ├── App.css                 # Global styles
│   └── main.jsx                # Entry point
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## 🎯 Usage Guide

### Creating Your First Task

1. Navigate to the Tasks page from the sidebar
2. Click "New Task" button
3. Fill in task details (title, description, status, priority)
4. Click "Create Task"

### Uploading Files

1. Go to the Files page
2. Click "Upload File" button
3. Select a file from your computer
4. The file will be uploaded and appear in your file list

### Viewing Activity

1. Click on Activity in the sidebar
2. See all your recent actions grouped by date
3. Track your productivity patterns

### Updating Profile

1. Navigate to Profile page
2. Click "Edit Profile"
3. Update your name
4. Click "Save Changes"

## 🔒 Security

- All authentication is handled securely by Appwrite
- Session management with secure cookies
- User data isolation (users can only access their own data)
- Input validation on both client and server side

## 🎨 Customization

### Changing Colors

Edit the CSS variables in `src/App.css`:

```css
:root {
  --color-primary: #f59e0b;    /* Amber */
  --color-secondary: #6366f1;  /* Indigo */
  --color-accent: #ec4899;     /* Pink */
}
```

### Changing Fonts

Update the font imports in `src/App.css` and modify `tailwind.config.js`.

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 🌐 Deployment

You can deploy this app to:
- Vercel
- Netlify
- AWS Amplify
- Any static hosting service

Make sure to set up environment variables for your Appwrite credentials.

## 📧 Support

For support, please open an issue in the repository or contact the development team.

---

Built with ❤️ using React, Tailwind CSS, and Appwrite
