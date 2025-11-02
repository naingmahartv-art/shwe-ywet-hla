// Install this package first: npm install @google-cloud/storage
import { Storage } from '@google-cloud/storage';
import fs from 'fs';


const bucketName = 'syh-ocr-1'; 
const localDestination ="./"; // Local path to save the file

const makeDirIfNotExists = (prefix) => {
  const dir = `./res/vision_results/${prefix}`;
  if (!fs.existsSync(dir)){
    fs.mkdirSync(dir, { recursive: true });
  }
}

// const Book = "MaAinKan"; // Change this to your book name
// fs.mkdirSync('./res/vision_results/'+Book, { recursive: true });
// const fileListRaw = fs.readFileSync(`../OcrOutput/${Book}.json`, 'utf-8');
// const fileList = JSON.parse(fileListRaw);
// console.log(fileList);

// Creates a client instance (uses Application Default Credentials for auth)
const storage = new Storage();

/**
 * Downloads a file from GCS to a local path.
 * @param {{name:string}} file The name of the GCS bucket.
 */
export async function downloadFileToLocal(file) {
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
    return {message: 'Download complete', path: options.destination};
  } catch (err) {
    console.error(`❌ ERROR downloading file: ${err.message}`);
    return {error: err.message};
    // A common error is "No such object" if the file name is incorrect.
  }
}
export const downloadFilesToLocal = async (files,prefix) => {
  if(prefix) {
    makeDirIfNotExists(prefix);
  }else{
    return {error: 'No prefix specified'};
  }

  let results = [];
  for (const file of files) {
    const res = await downloadFileToLocal(file);
    results.push(res);
  }   

  return results;
}