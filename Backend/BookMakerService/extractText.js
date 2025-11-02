import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';

const Book = "MaAinKan"; // Change this to your book name
const fileListRaw = fs.readFileSync(`../OcrOutput/${Book}.json`, 'utf-8');
console.log(fileListRaw);
const fileList = JSON.parse(fileListRaw);
// Local path to save the file

function sortFilesByPage() {
    
    // Regular Expression to find the first number after 'output-'
    const getStartPageNumber = (fileName) => {
        const match = fileName.match(/output-(\d+)-to-/);
        if (match && match[1]) {
            // Convert the matched string (the page number) to an integer
            return parseInt(match[1], 10);
        }
        return Infinity; // Fallback for files that don't match the expected pattern
    };

    fileList.sort((a, b) => {
        const startA = getStartPageNumber(a.name);
        const startB = getStartPageNumber(b.name);
        
        // The standard numerical comparison: a - b
        // If startA is smaller, a comes first (ascending order)
        return startA - startB;
    });

    console.log(fileList);
}
sortFilesByPage();

export function extractFullText(data) {
  // Use map to get the 'text' field from each response and then join them.
  // We use flatMap for robust handling of potentially missing data, though 
  // map and filter would also work.
  const allText = data.responses
    // 1. Map each response object to its fullTextAnnotation.text value.
    .map(response => response.fullTextAnnotation?.text)
    // 2. Filter out any null or undefined values in case the field is missing.
    .filter(text => text)
    // 3. Join all the extracted text strings with a newline character for separation.
    .join('\n\n---\n\n'); // Use a clear separator for text from different pages

  return allText;
}

function extractTextByPage() {
    const pages = [];
    fileList.forEach((file,index) => {
        const dataRaw = fs.readFileSync('./res/'+file.name, 'utf-8');
        const data = JSON.parse(dataRaw);
        const text =   extractFullText(data);
        pages.push({page:index,text:text});
    });
    return pages;
}

function saveExtractedText(book) {
    const outputDir = './res/books/'+Book+"/"; // Directory to save the text files
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    const pages = extractTextByPage();
    const allPagesText = pages.map(p => p.text).join('\n\n---\n\n');
    const allTextFilePath = path.join(outputDir, `${Book}_full_text.txt`);
    fs.writeFileSync(allTextFilePath, allPagesText, 'utf-8');
    console.log(`Extracted full text saved to ${allTextFilePath}`);
    // for (const page of pages) {
    //     const outputFilePath = path.join(outputDir, `page_${page.page + 1}.text`);
    //     fs.writeFileSync(outputFilePath, page.text, 'utf-8');
    //     console.log(`Extracted text for page ${page.page + 1} saved to ${outputFilePath}`);
    // }       
}

function zipExtractedText() {
    const outputDir = './res/books/'+Book+"/"; // Directory where the text files are saved
    const zipFilePath = `./res/zip/${Book}_syh.pdf`; // Path for the output ZIP file  
    if (!fs.existsSync('./res/zip/')) {
        fs.mkdirSync('./res/zip/', { recursive: true });
    }   
    const zip = new JSZip();
    const files = fs.readdirSync(outputDir);    
    // files.forEach(file => {
    const filePath = path.join(outputDir, file);
    const fileData = fs.readFileSync(filePath, 'utf-8');
    zip.file(file, fileData);
    // });
    zip.generateAsync({ type: 'nodebuffer' })
        .then(content => {
            fs.writeFileSync(zipFilePath, content);
            console.log(`All extracted text files zipped to ${zipFilePath}`);
        })
        .catch(err => {
            console.error('Error creating ZIP file:', err);
        });
}    

function main() {
    saveExtractedText(Book);
    // zipExtractedText();
}  


main();