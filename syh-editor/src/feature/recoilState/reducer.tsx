// import { useRecoilState } from "recoil";
// import { bookOcrResultState, startBookOcrMakingState } from ".";
// import { checkOcrStatusApi, startOcrApi } from "../apiClient/BookMaking";

// export const BookMakingProcesser = (bookPath:string,bookName:string) => {
//     const [ocrInfo,setOcrInfo] = useRecoilState(startBookOcrMakingState);
//     const [ocrResult,setOcrResult] = useRecoilState(bookOcrResultState);
//     let intervalId: NodeJS.Timeout;

//     const startingOCR = async () =>{
//         try {
//             const res = await startOcrApi(bookPath,bookName) 
//             if( res != undefined && !res.operation_name){
//                 return {complete:false,data:null,error:"Failed to start OCR process"}
//             }else if(res != undefined){
//                 setOcrInfo(res);
//             }
//             intervalId = setInterval(async () => {
//                 await checkingStatus();
//             },2000);
//         } catch (error) {
            
//         }
//     }

//     const checkingStatus = async () =>{
//         const res = await checkOcrStatusApi(ocrInfo?.operation_name as string);
//         if( res != undefined && res?.done){
//             if(res.done){
//                 clearInterval(intervalId);
//                 setOcrResult(res);
//             }
//         }else if(res != undefined && !res?.done && res.status === "RUNNING"){
//             setOcrResult(res);
//         }else if(res != undefined && !res?.done && res.status === "FAILED"){
//             clearInterval(intervalId);
//             setOcrResult(res);
//         } else{
//             clearInterval(intervalId);
//             setOcrResult(undefined);
//         }
//     }

//     return {startingOCR}

// }
import { useState, useCallback, useRef, useEffect } from 'react'; // Import useState, useCallback, and useRef
import { useRecoilState } from "recoil";
import { bookOcrResultState, startBookOcrMakingState } from ".";
import { checkOcrStatusApi, startOcrApi } from "../apiClient/BookMaking";
import { BookStartMakingOcrRes } from '../../types/models/BookStartMakingOcrRes';

// 1. Rename to Custom Hook and add necessary imports
export const useBookMakingProcessor = (bookPath: string, bookName: string) => {
    // Hooks must be called at the top level of the custom hook
    const [ocrInfo, setOcrInfo] = useRecoilState(startBookOcrMakingState);
    const [ocrResult, setOcrResult] = useRecoilState(bookOcrResultState);

    // 2. Use useRef to hold the mutable intervalId across renders
    const intervalRef = useRef<NodeJS.Timeout | undefined>();

    // Helper to clear interval
    const clearTimer = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = undefined;
            console.log("Interval cleared.");
        }
    }, []); // This helper depends on nothing, so the dependency array is empty

    // 3. Convert checkingStatus to a useCallback function
    // Dependencies: ocrInfo (read), setOcrResult (write), clearTimer (read)
    const checkingStatus = useCallback(async (ocrInfo:BookStartMakingOcrRes,prefix:string) => {
        // Use the optional chaining on ocrInfo to handle potential undefined state
        console.log("Checking OCR Status for operation:", ocrInfo);
        const operationName = ocrInfo?.operation_name;

        // Exit if the operation name isn't available yet
        if (!operationName) {
            clearTimer();
            console.error("Operation name missing, stopping status check.");
            return;
        }

        const res = await checkOcrStatusApi(operationName as string,prefix);

        if (res != undefined) {
            if (res.done) {
                clearTimer();
                setOcrResult(res);
            } else if (!res.done && res.status === "RUNNING") {
                setOcrResult(res);
            } else if (!res.done && res.status === "FAILED") {
                clearTimer();
                setOcrResult(res);
            }
        } else {
            clearTimer();
            setOcrResult(undefined);
        }
    }, [ setOcrResult, clearTimer]); // Dependencies are crucial!

    // The startingOCR function does not use useCallback unless it is passed 
    // down to a child component, but we will adjust it to use the new setup.
    const startingOCR = async () => {
        try {
            // Clear any existing interval before starting a new one
            clearTimer(); 

            const res = await startOcrApi(bookPath, bookName);
            console.log("OCR Start Response:", res);
            if (res?.operation_name) {
                // Update the state with the new operation info
                setOcrInfo(res);

                // Start checking status immediately
                // await checkingStatus(); 
                
                // Set the interval, storing the ID in the ref
                intervalRef.current = setInterval(async () => {
                    // Call the memoized checkingStatus function
                    await checkingStatus(res,bookName); 
                }, 10000);

            } else {
                return { complete: false, data: null, error: "Failed to start OCR process" }
            }
        } catch (error) {
            console.error("Error starting OCR:", error);
            // Handle error state setting if necessary
        }
    }

    // IMPORTANT: Add an useEffect hook to ensure the interval is always cleared
    // when the component using this hook unmounts.
    useEffect(() => {
        // Cleanup function runs on unmount
        return () => {
            clearTimer();
        };
    }, [clearTimer]); // Dependency array ensures we use the stable clearTimer function

    return { startingOCR, clearTimer }
}