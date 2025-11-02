import React, { useReducer, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecoilState, useRecoilValue } from 'recoil';
import { bookMasterResult, bookOcrResultState, booksState } from '../../feature/recoilState';
import { useBookMakingProcessor } from '../../feature/recoilState/reducer';
import { useOcrFileProcess } from '../../feature/hook/OcrFileManage';
import { db, FSDBCollectionName } from '../../utils/firebase';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';

// --- Conceptual UI Components (Imagine these are imported from a library like Chakra UI or MUI) ---
const Button = ({ children, onClick, disabled, variant = 'solid', colorScheme = 'indigo', icon: Icon, ...props }: any) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`flex items-center justify-center space-x-2 px-6 py-3 rounded-lg font-bold transition duration-300 shadow-md 
      ${disabled ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : `bg-${colorScheme}-600 text-white hover:bg-${colorScheme}-700`}
      ${Icon && 'pl-4 pr-6'}
    `}
        {...props}
    >
        {Icon && <Icon className="w-5 h-5" />}
        <span>{children}</span>
    </button>
);

const Spinner = () => <span className="animate-spin text-2xl mr-3">🌀</span>;
const CheckIcon = (props: any) => <span {...props}>✅</span>;
const ErrorIcon = (props: any) => <span {...props}>❌</span>;
const PlayIcon = (props: any) => <span {...props}>▶️</span>;
const DownloadIcon = (props: any) => <span {...props}>⬇️</span>;
const EyeIcon = (props: any) => <span {...props}>👁️</span>;

const Alert = ({ status, children }: { status: 'info' | 'success' | 'error', children: React.ReactNode }) => {
    let color = '';
    let bgColor = '';
    let borderColor = '';
    let Icon = null;

    switch (status) {
        case 'success':
            color = 'text-green-800';
            bgColor = 'bg-green-50';
            borderColor = 'border-green-500';
            Icon = CheckIcon;
            break;
        case 'error':
            color = 'text-red-800';
            bgColor = 'bg-red-50';
            borderColor = 'border-red-500';
            Icon = ErrorIcon;
            break;
        default:
            color = 'text-blue-800';
            bgColor = 'bg-blue-50';
            borderColor = 'border-blue-500';
            Icon = null;
    }

    return (
        <div className={`p-4 mt-4 border-l-4 ${borderColor} ${bgColor} ${color} rounded-md flex items-center`}>
            {Icon && <Icon className="w-6 h-6 mr-3" />}
            <div>{children}</div>
        </div>
    );
};
// ------------------------------------------------------------------------------------------

// --- TypeScript & Reducer (Same powerful logic as before) ---
type ProcessState = {
    step: 1 | 2 | 3;
    isLoading: boolean;
    message: string;
    error: string | null;
    bookId: string | null;
    finalResult: string | null;
};

type Action =
    | { type: 'START_PROCESS', message: string, currentStep: 1 | 2 }
    | { type: 'STEP_1_SUCCESS', bookId: string, message: string }
    | { type: 'STEP_2_SUCCESS', message: string }
    | { type: 'STEP_3_SUCCESS', finalResult: string, message: string }
    | { type: 'FAILURE', error: string }
    | { type: 'RESET_STATE' };

const initialState: ProcessState = { /* ... same as before */
    step: 1, isLoading: false, message: 'Ready to begin the three-step publishing process.', error: null, bookId: null, finalResult: null,
};

const processReducer = (state: ProcessState, action: Action): ProcessState => {
    switch (action.type) {
        case 'START_PROCESS':
            return { ...state, isLoading: true, error: null, message: action.message };
        case 'STEP_1_SUCCESS':
            return { ...state, isLoading: false, step: 2, bookId: action.bookId, message: action.message };
        case 'STEP_2_SUCCESS':
            return { ...state, isLoading: false, step: 3, message: action.message };
        case 'STEP_3_SUCCESS':
            return { ...state, isLoading: false, finalResult: action.finalResult, message: action.message };
        case 'FAILURE':
            return { ...state, isLoading: false, error: action.error, message: 'Process failed. Please try again.' };
        case 'RESET_STATE':
            return initialState;
        default:
            return state;
    }
};
// -------------------------------------------------------------

// --- Placeholder APIs ---
// const bookMakingApi = async () => { /* ... API call logic ... */
//     await new Promise(resolve => setTimeout(resolve, 2000));
//     if (Math.random() > 0.3) {
//         return { success: true, bookId: 'BOOK-PERFECT-UI-999' };
//     } else {
//         throw new Error('Book compilation failed: Check API logs.');
//     }
// };

const downloadFileApi = async (bookId: string) => { /* ... API call logic ... */
    await new Promise(resolve => setTimeout(resolve, 1500));
    if (Math.random() > 0.1) {
        return { success: true, message: `Download successful for ${bookId}.` };
    } else {
        throw new Error('File download failed: Asset not found on server.');
    }
};
// -------------------------------------------------------------


// --- Main Component ---
const MultiStepProcessUI: React.FC = () => {
    const [state, dispatch] = useReducer(processReducer, initialState);
    const { step, isLoading, message, error, bookId, finalResult } = state;
    const [ocrResult] = useRecoilState(bookOcrResultState);
    const masterBookResult= useRecoilValue(bookMasterResult);

    const allBooks = useRecoilValue(booksState);
    const navigate = useNavigate();
    console.log("All Books from Recoil State:", allBooks);
    // Extract book ID from URL
    const book = allBooks.find(b => String(b.id) === window.location.pathname.split("/").pop());
    console.log("Book Details", book, window.location.pathname.split("/").pop());

     const afterDelimiter = book?.samplePdfUrl[0].split('%2F')[1]||""; 
        const extractedValue = afterDelimiter.split('.pdf')[0];
        const {startingOCR} = useBookMakingProcessor(extractedValue,book?.id||"NoName");
        const {processFileAsMasterBook} = useOcrFileProcess();




    // Step 1 Handler
    const handleBookMaking = useCallback(async () => {
        dispatch({ type: 'START_PROCESS', message: 'Step 1: Calling Book Making API...', currentStep: 1 });
        try {
           
            startingOCR();
        } catch (err: any) {
            dispatch({ type: 'FAILURE', error: err.message });
        }
    }, []);

    useEffect(() => {   
        if(ocrResult && ocrResult.done){
            dispatch({ type: 'STEP_1_SUCCESS', bookId: ocrResult.message, message: `Book - ${book?.title} making ocr successfully ` });
        }       
    }, [ocrResult]);

    // Step 2 Handler
    const handleDownload = useCallback(async () => {
        if (!ocrResult) return;
        if(!ocrResult.result_files || ocrResult.result_files.length===0)    return;
        dispatch({ type: 'START_PROCESS', message: 'Step 2: Calling Download File API...', currentStep: 2 });
        try {
            const result = await processFileAsMasterBook(ocrResult.result_files,book?.id||"NoName");
            dispatch({ type: 'STEP_2_SUCCESS', message: `${result} Step 3 is now available.` });
        } catch (err: any) {
            dispatch({ type: 'FAILURE', error: err.message });
        }
    }, [ocrResult]);

    // Step 3 Handler
    const handleShowResult = useCallback(async() => {
        if(!masterBookResult || !masterBookResult.data) return;
        const bookDocRef = doc(db,  FSDBCollectionName.BOOKS,book?.id||"");
        await updateDoc(bookDocRef, { masterUrl:masterBookResult.data.results.gcs_path,isMasterBook: true });
        dispatch({ type: 'START_PROCESS', message: 'Step 3: Displaying Final Result...', currentStep: 2 });
        const finalMsg = `The entire publishing workflow is complete for Book ID: ${bookId}.`;
        dispatch({
            type: 'STEP_3_SUCCESS',
            finalResult: finalMsg,
            message: `Book ID: ${bookId} is now fully processed and available. And Master Book URL is ${masterBookResult.data.results.gcs_path}`
        });
    }, [masterBookResult]);

    // --- Render Steps (Focus on Status Visuals) ---
    const renderStepButton = (currentStep: 1 | 2 | 3, label: string, handler: () => void, icon: React.FC<any>) => {
        const isCurrent = step === currentStep && !finalResult;
        const isCompleted = step > currentStep || (step === 3 && currentStep === 3 && finalResult);
        const isDisabled = isLoading || step < currentStep || !!finalResult;
        const isRunning = isLoading && step === currentStep;

        let buttonColorScheme = 'indigo';
        if (isCompleted) buttonColorScheme = 'green';
        else if (isDisabled) buttonColorScheme = 'gray';

        let buttonIcon = icon;
        if (isCompleted) buttonIcon = CheckIcon;
        else if (isRunning) buttonIcon = Spinner;

        return (
            <div className="flex justify-between items-center p-4 border rounded-lg shadow-sm bg-white">
                <div className={`flex items-center space-x-3 ${isCompleted ? 'text-green-700' : 'text-gray-900'}`}>
                    <span className={`text-xl font-bold p-2 rounded-full ${isCompleted ? 'bg-green-100' : 'bg-gray-100'}`}>{currentStep}</span>
                    <span className="font-medium text-lg">{label}</span>
                </div>
                <Button
                    onClick={handler}
                    disabled={isDisabled}
                    colorScheme={buttonColorScheme}
                    icon={buttonIcon}
                >
                    {isRunning ? 'Working...' : (isCompleted ? 'Complete' : label.split(' ')[0])}
                </Button>
            </div>
        );
    };

    if (!book) {
        return <div className="p-5">Book not found.({window.location.pathname.split("/").pop()})</div>;
    }

    return (
        <div className="p-8 max-w-2xl mx-auto bg-gray-50 min-h-screen">
            <h1 className="text-4xl font-extrabold text-gray-800 mb-2">
                Publishing Workflow Manager
            </h1>
            <p className="text-gray-600 mb-6">Process a book creation, download, and final display across three sequential steps.</p>

            {/* --- Status & Messages --- */}
            {(error || message) && (
                <Alert status={error ? 'error' : 'info'}>
                    {error || message}
                </Alert>
            )}

            {/* --- Progress Steps --- */}
            <div className="space-y-4 mt-6">
                {renderStepButton(1, 'Call Book Making API', handleBookMaking, PlayIcon)}
                {renderStepButton(2, 'Call Download File API', handleDownload, DownloadIcon)}
                {renderStepButton(3, 'Show Final Result', handleShowResult, EyeIcon)}
            </div>

            {/* --- Final Output Card --- */}
            {finalResult && (
                <div className="mt-8 p-6 bg-purple-50 border-t-4 border-purple-500 rounded-lg shadow-xl">
                    <h3 className="text-2xl font-bold text-purple-800 mb-3 flex items-center">
                        <span className="text-3xl mr-3">✨</span> Final Result
                    </h3>
                    <p className="text-gray-700">{finalResult}</p>
                    <div className="mt-4">
                        <Button onClick={() => dispatch({ type: 'RESET_STATE' })} colorScheme="red" variant="outline">
                            Start New Workflow
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MultiStepProcessUI;