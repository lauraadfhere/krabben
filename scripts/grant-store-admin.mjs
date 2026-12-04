import {Client, Query, Users} from 'node-appwrite';

const endpoint = process.env.APPWRITE_ENDPOINT;
const projectId = process.env.APPWRITE_PROJECT_ID;
const apiKey = process.env.APPWRITE_API_KEY;
const email = process.argv[2]?.trim().toLowerCase();

if (!endpoint || !projectId || !apiKey) {
  throw new Error('Set APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID and APPWRITE_API_KEY in .env.local first.');
}
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Usage: npm run appwrite:grant-admin -- reader@example.com');
}

const users = new Users(new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey));
const results = await users.list([Query.equal('email', [email])]);
const user = results.users.find((candidate) => candidate.email.toLowerCase() === email);
if (!user) {
  throw new Error(`No Appwrite user exists with the email ${email}. Have them register first.`);
}

if (!user.labels.includes('storeadmin')) {
  await users.updateLabels(user.$id, [...user.labels, 'storeadmin']);
}
console.log(`Store administrator access is enabled for ${email}.`);
