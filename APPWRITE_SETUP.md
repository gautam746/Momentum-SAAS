# Appwrite Setup Guide for Momentum

This guide will walk you through setting up your Appwrite backend for the Momentum productivity SaaS application.

## Step 1: Create an Appwrite Account

1. Go to https://cloud.appwrite.io/
2. Sign up for a free account
3. Verify your email address

## Step 2: Create a New Project

1. Click "Create Project" in your Appwrite Console
2. Name it "Momentum" (or any name you prefer)
3. Copy your **Project ID** - you'll need this later

## Step 3: Set Up Authentication

1. In your project, go to **Auth** in the left sidebar
2. Under "Auth Methods", ensure **Email/Password** is enabled
3. Configure security settings as needed

## Step 4: Create Database

1. Click **Databases** in the left sidebar
2. Click "Create Database"
3. Name it "momentum-db"
4. Copy the **Database ID**

## Step 5: Create Collections

### Collection 1: Tasks

1. In your database, click "Create Collection"
2. Name: `tasks`
3. Copy the **Collection ID**
4. Add the following attributes:

   **Attributes:**
   - `userId` 
     - Type: String
     - Size: 255
     - Required: Yes
   
   - `title`
     - Type: String
     - Size: 255
     - Required: Yes
   
   - `description`
     - Type: String
     - Size: 10000
     - Required: No
   
   - `status`
     - Type: String
     - Size: 50
     - Required: Yes
     - Default: "pending"
   
   - `priority`
     - Type: String
     - Size: 50
     - Required: No
     - Default: "medium"

5. **Set Permissions:**
   - Go to "Settings" tab in the collection
   - Under "Permissions", add:
     - Role: `users` (any authenticated user)
     - Permissions: Create, Read, Update, Delete ✓

### Collection 2: Activity

1. Create another collection named `activity`
2. Copy the **Collection ID**
3. Add the following attributes:

   **Attributes:**
   - `userId`
     - Type: String
     - Size: 255
     - Required: Yes
   
   - `action`
     - Type: String
     - Size: 255
     - Required: Yes
   
   - `taskTitle`
     - Type: String
     - Size: 255
     - Required: No
   
   - `timestamp`
     - Type: DateTime
     - Required: Yes

4. **Set Permissions:**
   - Role: `users` (any authenticated user)
   - Permissions: Create, Read, Update, Delete ✓

## Step 6: Create Storage Bucket

1. Click **Storage** in the left sidebar
2. Click "Create Bucket"
3. Name: `files`
4. Copy the **Bucket ID**
5. Configure settings:
   - Maximum file size: 50MB (or your preference)
   - Allowed file extensions: Leave empty for all types, or specify: jpg, jpeg, png, pdf, doc, docx, txt
   - Compression: Optional
   - Encryption: Recommended

6. **Set Permissions:**
   - Role: `users` (any authenticated user)
   - Permissions: Create, Read, Update, Delete ✓

## Step 7: Update Your Code

Open `src/appwrite/config.js` in your project and update the following:

```javascript
import { Client, Account, Databases, Storage } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://cloud.appwrite.io/v1')
  .setProject('YOUR_PROJECT_ID'); // Replace with your Project ID

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export const DATABASE_ID = 'YOUR_DATABASE_ID'; // Replace with your Database ID
export const TASKS_COLLECTION_ID = 'YOUR_TASKS_COLLECTION_ID'; // Replace with Tasks Collection ID
export const ACTIVITY_COLLECTION_ID = 'YOUR_ACTIVITY_COLLECTION_ID'; // Replace with Activity Collection ID
export const BUCKET_ID = 'YOUR_BUCKET_ID'; // Replace with Bucket ID

export { client };
```

## Step 8: Test Your Setup

1. Run `npm install` to install dependencies
2. Run `npm run dev` to start the development server
3. Register a new user account
4. Try creating a task
5. Try uploading a file
6. Check the Activity page

## Common Issues and Solutions

### Issue: "User (role: guests) missing scope (account)"
**Solution:** Make sure you're logged in. Try logging out and logging back in.

### Issue: "Document with the requested ID could not be found"
**Solution:** Check that your Collection IDs match in the config.js file.

### Issue: "Unauthorized scope"
**Solution:** Check collection permissions - ensure "users" role has Create, Read, Update, Delete permissions.

### Issue: "File size exceeds maximum allowed size"
**Solution:** Adjust the maximum file size in your storage bucket settings.

### Issue: "Invalid document structure"
**Solution:** Verify that all required attributes exist in your collections.

## Security Best Practices

1. **Never commit** your Appwrite credentials to public repositories
2. Use environment variables for production deployments
3. Set up proper rate limiting in Appwrite
4. Regularly review and update permissions
5. Enable two-factor authentication for your Appwrite account
6. Set up session limits and timeouts

## Environment Variables (Production)

For production deployment, create a `.env` file:

```env
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=your_project_id
VITE_APPWRITE_DATABASE_ID=your_database_id
VITE_APPWRITE_TASKS_COLLECTION_ID=your_tasks_collection_id
VITE_APPWRITE_ACTIVITY_COLLECTION_ID=your_activity_collection_id
VITE_APPWRITE_BUCKET_ID=your_bucket_id
```

Then update your `config.js` to use these variables:

```javascript
client
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
// ... etc
```

## Additional Features (Optional)

### Email Templates
1. Go to Auth → Settings → Email Templates
2. Customize email verification and password recovery templates

### Webhooks
1. Go to Settings → Webhooks
2. Set up webhooks for real-time notifications

### Functions
1. Create serverless functions for advanced backend logic
2. Go to Functions → Create Function

## Need Help?

- Appwrite Documentation: https://appwrite.io/docs
- Appwrite Discord: https://appwrite.io/discord
- Appwrite GitHub: https://github.com/appwrite/appwrite

---

Happy coding! 🚀
