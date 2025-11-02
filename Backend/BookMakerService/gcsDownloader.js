// Install this package first: npm install @google-cloud/storage
import { Storage } from '@google-cloud/storage';
import path from 'path';
import fs from 'fs';

// --- Configuration ---
// NOTE: Ensure your environment is authenticated. The standard way is to set 
// the GOOGLE_APPLICATION_CREDENTIALS environment variable to your key file path.
const bucketName = 'syh-ocr-1'; 
const gcsFileName = 'folder/file_on_gcs.txt'; // Path to the file in your bucket
const localDestination ="./"; // Local path to save the file
const Book = "MaAinKan"; // Change this to your book name
fs.mkdirSync('./res/vision_results/'+Book, { recursive: true });
const fileListRaw = fs.readFileSync(`../OcrOutput/${Book}.json`, 'utf-8');
const fileList = JSON.parse(fileListRaw);
console.log(fileList);

// Creates a client instance (uses Application Default Credentials for auth)
const storage = new Storage();

/**
 * Downloads a file from GCS to a local path.
 * @param {{name:string,uri:string}} file The name of the GCS bucket.
 * @param {string} localDestination The local path to save the downloaded file.
 */
async function downloadFileToLocal(file) {
  const options = {
    destination: './res/'+file.name
  };

  try {
    console.log(`Starting download of ${file}}...`);

    await storage
      .bucket(bucketName)
      .file(file.name)
      .download(options);

    console.log(`✅ Download complete! File saved to: ${localDestination}`);
  } catch (err) {
    console.error(`❌ ERROR downloading file: ${err.message}`);
    // A common error is "No such object" if the file name is incorrect.
  }
}

fileList.forEach(async file => {
    await downloadFileToLocal(file);
});