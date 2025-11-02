import path from 'path';
import fs from 'fs';

// const Book = "MaAinKan"; // Change this to your book name
// const fileListRaw = fs.readFileSync(`../OcrOutput/${Book}.json`, 'utf-8');
// console.log(fileListRaw);
// const fileList = JSON.parse(fileListRaw);
// Local path to save the file

function sortFilesByPage(fileList = [{name: "", uri: ""}]) {
    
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

    return fileList;
}
 function extractFullText(data) {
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


export function extractTextByPage(fileList = [{name: "", uri: ""}]) {
    const pages = [];
    fileList.forEach((file,index) => {
        const dataRaw = fs.readFileSync('./res/'+file.name, 'utf-8');
        const data = JSON.parse(dataRaw);
        const text =   extractFullText(data);
        pages.push({page:index,text:text});
    });
    return pages;
}

export function saveExtractedText(files=[{name: "", uri: ""}],prefix) {

    return new Promise((resolve, reject) => {
        try {
                const sortedFileList = sortFilesByPage(files);
                console.log('Sorted File List:', sortedFileList);
                const pages = extractTextByPage(sortedFileList);
                const allPagesText = pages.map(p => p.text).join('\n\n---\n\n');
            resolve(allPagesText);
        } catch (error) {
            reject(error);
        }       
    });
    // const outputDir = './res/books/'+prefix+"/"; // Directory to save the text files
    // if (!fs.existsSync(outputDir)) {
    //     fs.mkdirSync(outputDir, { recursive: true });
    // }
    // const sortedFileList = sortFilesByPage(files);
    // const pages = extractTextByPage(sortedFileList);
    // const allPagesText = pages.map(p => p.text).join('\n\n---\n\n');
    // // const allTextFilePath = path.join(outputDir, `${prefix}_full_text.txt`);
    // // fs.writeFileSync(allTextFilePath, allPagesText, 'utf-8');
    // return allPagesText
}
