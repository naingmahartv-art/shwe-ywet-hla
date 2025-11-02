// 1. Import the Express module
// const express = require('express');
// const bodyParser = require('body-parser');
// const cors = require('cors');
// const { downloadFileToLocal } = require('./src/GSC_Downloader');

import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { downloadFilesToLocal, downloadFileToLocal } from './src/GSC_Downloader.js';
import { saveExtractedText } from './src/MakeRawBook.js';
import { uploadFilesToGCS } from './src/GSC_Upload.js';


// 2. Create an Express application instance
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// 3. Define the port the server will listen on
const port = 3000;

// 4. Define a basic route for the homepage (/)
// This function runs whenever a GET request is made to the root URL
app.get('/', (req, res) => {      
  res.send('Hello World! This is my Express App.');
});


app.post('/ocr/download', (req, res) => { 
  /**
   * @param {{name:string,uri:string}[]} files The name of the GCS bucket.
   */
  console.log('Request to download files:', req.body);
  const  {files,prefix}  = req.body;   
  if (!files || !Array.isArray(files)) {
    return res.status(400).send('Invalid request: "files" should be an array.');
  }  
  downloadFilesToLocal(files,prefix).then((data) => {
    res.send({message: 'Files downloaded', results: data});
  }).catch(err => {
    res.status(500).send('Error downloading file: ' + err.message);
  })
});

app.post('/ocr/master/upload', (req, res) => { 
  /**
   * @param {{name:string,uri:string}[]} files The name of the GCS bucket.
   */
  const  {files,prefix}  = req.body;   
  if (!files || !Array.isArray(files)) {
    return res.status(400).send('Invalid request: "files" should be an array.');
  }  
  saveExtractedText(files,prefix).then((data) => {
    uploadFilesToGCS(data,prefix).then((uploadRes) => {
        res.send({message: 'Files Processing & uploaded', results: uploadRes});
    }).catch(err => {
        res.status(500).send('Error uploading file: ' + err.message);
    })
  }).catch(err => {
    res.status(500).send('Error processing file: ' + err.message);
  })
});

// 5. Start the server and listen for connections
app.listen(port, () => {
  console.log(`Express app listening at http://localhost:${port}`);
});