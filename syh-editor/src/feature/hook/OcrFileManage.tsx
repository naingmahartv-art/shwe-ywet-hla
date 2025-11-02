import { useSetRecoilState } from "recoil";
import { ResultFile } from "../../types/models/BookStartMakingOcrRes";
import { downloadFileApi, extractTextAndUploadToGCSApi } from "../apiClient/BookMaking"
import { bookMasterResult } from "../recoilState";

export const useOcrFileProcess = () => {
    const setBookMasterResult = useSetRecoilState(bookMasterResult);
    const processFileAsMasterBook = async (files:ResultFile[],prefix:string) => {
        try {
            setBookMasterResult({result:"Processing...",loading:true,data:undefined});
            const downloadStatus = await downloadFileApi(files,prefix);
            if(downloadStatus){
                const uploadStatus = await extractTextAndUploadToGCSApi(files,prefix);
                setBookMasterResult({result:uploadStatus?.message||"Process completed",loading:false,data:uploadStatus});
                return uploadStatus?.message||"Process completed";
            }else{
                setBookMasterResult({result:"Download failed",loading:false,data:undefined});
                return "Download failed";
            }
        } catch (error) {
            setBookMasterResult({result:"An error occurred",loading:false,data:undefined});
            return "An error occurred";
        }
    }   

    return {processFileAsMasterBook};
}