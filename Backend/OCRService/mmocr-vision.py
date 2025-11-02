import os
import time
from google.cloud import vision
from google.cloud import storage
import json

# --- 1. CONFIGURATION ---

# CRITICAL FIX: The GCS input URI must use the native appspot.com bucket name, 
# NOT the firebasestorage.googleapis.com URL.
GCS_INPUT_URI = "gs://shweywethla-49cb4.firebasestorage.app/application/1758301621474.pdf" 

BOOKMARK = "MaAinKan"

# NOTE: Ensure the 'syh-ocr' bucket exists and the Vision Service Agent 
# has Storage Object Creator permissions on it.
GCS_OUTPUT_URI = "gs://syh-ocr1/vision_results/" + BOOKMARK + "/"

# A local file path to save the final extracted text
LOCAL_OUTPUT_TEXT_FILE = "extracted_text.txt"

# --- 2. MAIN OCR FUNCTION ---
# New: Local file path to save the list of GCS paths
LOCAL_LIST_OUTPUT_FILE = "../OcrOutput/"+BOOKMARK +".json"

# --- 2. MAIN OCR FUNCTION ---

def async_detect_document_text_gcs(gcs_source_uri, gcs_destination_uri):
    """
    Performs OCR and returns a list of dictionaries containing the file name and full GCS URI 
    of each JSON result file created by the Vision API.
    """
    print(f"Starting OCR job for: {gcs_source_uri}")

    vision_client = vision.ImageAnnotatorClient()
    storage_client = storage.Client()

    # --- Setup Request ---
    input_config = vision.InputConfig(
        gcs_source=vision.GcsSource(uri=gcs_source_uri),
        mime_type="application/pdf", 
    )
    features = [vision.Feature(type_=vision.Feature.Type.DOCUMENT_TEXT_DETECTION)]
    output_config = vision.OutputConfig(
        gcs_destination=vision.GcsDestination(uri=gcs_destination_uri),
        batch_size=20, 
    )
    async_request = vision.AsyncBatchAnnotateFilesRequest(
        requests=[
            vision.AsyncAnnotateFileRequest(
                input_config=input_config,
                features=features,
                output_config=output_config,
            )
        ]
    )

    # Start operation
    operation = vision_client.async_batch_annotate_files(requests=async_request.requests)
    print("Operation running. Waiting for result...")

    # Wait for the operation to complete
    try:
        operation.result(timeout=420) 
        print("Operation finished successfully.")
    except Exception as e:
        print(f"❌ Error waiting for operation result: {e}")
        return []

    # --- 3. LISTING RESULT FILES (NO PARSING) ---

    output_uri_parts = gcs_destination_uri.replace("gs://", "").split("/", 1)
    bucket_name = output_uri_parts[0]
    prefix = output_uri_parts[1] if len(output_uri_parts) > 1 else ""
    bucket = storage_client.bucket(bucket_name)

    # Get a list of all relevant Blob objects
    json_blobs = [
        blob for blob in bucket.list_blobs(prefix=prefix) 
        if blob.name.endswith('.json')
    ]

    if not json_blobs:
        print("Warning: No JSON output files were found.")
        return []

    # Create the final list of paths/URIs
    file_list = []
    base_uri = f"gs://{bucket_name}/"

    for blob in json_blobs:
        file_list.append({
            "name": blob.name,
            "uri": base_uri + blob.name 
        })

    print(f"✅ Found {len(file_list)} result file(s) in GCS.")
    return file_list

# --- 4. EXECUTION ---

if __name__ == "__main__":
    
    # Run the OCR job and get the list of file paths
    result_files = async_detect_document_text_gcs(
        GCS_INPUT_URI, GCS_OUTPUT_URI
    )

    if result_files:
        # --- NEW: Save the list to a local JSON file ---
        try:
            with open(LOCAL_LIST_OUTPUT_FILE, "w") as f:
                json.dump(result_files, f, indent=4)
            
            print("\n--- List of Vision OCR Result Files ---")
            for file_info in result_files:
                print(f"Path: {file_info['name']}")
                print(f"URI: {file_info['uri']}")
                print("-" * 20)
                
            print(f"✅ Success! File paths saved to: {LOCAL_LIST_OUTPUT_FILE}")
            
        except Exception as e:
            print(f"❌ Error saving JSON file: {e}")
    else:
        print("Operation failed or no result files were generated.")