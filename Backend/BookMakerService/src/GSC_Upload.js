import { Storage } from '@google-cloud/storage';
import fs from 'fs';
import path from 'path';
// const bucketName = 'syh-ocr1'; 
// Local path to save the file
// const localDestination ="./"; // Local path to save the file
const GCS_BUCKET_NAME = 'syh-master';
const UPLOAD_PATH_PREFIX = 'books/'; // Folder in GCS bucket to upload files
const storage = new Storage();
export const uploadFilesToGCS = async (content= "" , prefix) => {
  // Placeholder function to simulate file upload
  // In a real implementation, this would interact with Google Cloud Storage SDK
//   const { filename, content } = req.body;

//     if (!filename || !content) {
//         return res.status(400).json({ error: "Missing 'filename' or 'content' in request body." });
//     }
    
    // 1. Define the destination file path
    const gcsFileName = UPLOAD_PATH_PREFIX + prefix +".syh";
    const bucket = storage.bucket(GCS_BUCKET_NAME);
    const file = bucket.file(gcsFileName);
    try {
        // 2. Upload the content string
        // The upload() method is typically used for local files, but we can stream
        // the string content directly to a writable stream for efficient uploading.
        await file.save(content, {
            contentType: 'text/plain',
            resumable: false, // Not needed for small text files
        });

        const publicUrl = `https://storage.googleapis.com/${GCS_BUCKET_NAME}/${gcsFileName}`;

        return {
            status: "Success",
            message: "File successfully uploaded to GCS.",
            gcs_path: publicUrl,
        };

    } catch (error) {
        console.error(`GCS Upload Error: ${error.message}`);
        return { 
            error: "Failed to upload file to GCS.",
            details: error.message
        };
    }
};