import { Client, Account, Databases, Storage } from 'appwrite';

const client = new Client();

client
  .setEndpoint('https://fra.cloud.appwrite.io/v1') 
  .setProject('698833a30028cf4784c0'); // Your project ID

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export const DATABASE_ID = '69883450002609189960';
export const TASKS_COLLECTION_ID = 'task';
export const ACTIVITY_COLLECTION_ID = 'activity';
export const BUCKET_ID = '69883cb5001c39350d2f';

export { client };
