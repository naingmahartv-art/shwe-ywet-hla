export interface IMasterBookRes {
    message: string;
    results: {
        status: string;
        message: string;
        gcs_path: string;
    }
}
