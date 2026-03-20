import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const testGemini = async () => {
  const key = process.env.GEMINI_API_KEY;
  console.log('Testing Gemini API Key:', key ? `${key.substring(0, 8)}...` : 'MISSING');

  if (!key) {
    console.error('❌ Error: GEMINI_API_KEY is not defined in .env');
    process.exit(1);
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    
    // Attempt to list models to see what this key can access
    console.log('Fetching available models...');
    // Note: listModels is not on genAI directly in some versions, 
    // but we can try to get a model and see if it works or if we can find a list method.
    // In v0.21.0, there isn't a simple listModels on the main class usually.
    
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent('hi');
    console.log('✅ Success! Model gemini-1.5-flash is working.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Gemini Error Detail:');
    console.error('Status:', err.status);
    console.error('Message:', err.message);
    if (err.response) {
      console.error('Data:', JSON.stringify(err.response.data, null, 2));
    }
    process.exit(1);
  }
};

testGemini();
