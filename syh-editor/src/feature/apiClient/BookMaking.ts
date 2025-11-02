import axios from "axios";
import { BookMakingOcrResult, BookStartMakingOcrRes, ResultFile } from "../../types/models/BookStartMakingOcrRes";
import { IMasterBookRes } from "../../types/models/IMasterBook";


// --- OCR API Functions ---
export const startOcrApi = async (bookPath:string,prefix:string):Promise<BookStartMakingOcrRes|undefined> => {
  const url = "http://localhost:5000/api/v1/ocr/start";
  const body = {
    "input_uri": `gs://shweywethla-49cb4.firebasestorage.app/application/${bookPath}.pdf`,
    "output_prefix": prefix
  };

  try {
      const response = await axios.post(url, body);
      if(response.status === 200){
          return  response.data ;
      }
        return response.data as any;
  } catch (error) {
    return undefined as any;
  }

};

// This function checks the status until completion or failure.
export const checkOcrStatusApi = async (operationId: string,prefix:string):Promise<BookMakingOcrResult|undefined> => {
    const url = "http://localhost:5000/api/v1/ocr/status";
    const body = { operation_name: operationId, "output_prefix": prefix };

    try {
        const response = await axios.post(url, body);       
        if(response.status === 200){
            return response.data;
        }   
    } catch (error) {
      return undefined as any;
    }
};

// The Step 2 download API remains the same, but its bookId will now come from the OCR result.
export const downloadFileApi = async (files: ResultFile[] ,prefix:string) => { 
    try {
        await axios.post("http://localhost:3000/ocr/download",{
            files: files,
            prefix: prefix
        })
        return true;
    } catch (error) {
        console.error("Download failed", error);
        return false;
    }
};

export const extractTextAndUploadToGCSApi = async (files: ResultFile[] ,prefix:string):Promise<IMasterBookRes|undefined> => { 
    try {
        const response =await axios.post("http://localhost:3000/ocr/master/upload",{
            files: files,
            prefix: prefix
        })
        return response.data;
    } catch (error) {
        console.error("Download failed", error);
        return undefined ;
    }
};