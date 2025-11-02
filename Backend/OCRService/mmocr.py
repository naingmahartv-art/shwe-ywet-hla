from google.cloud import vision
import io
import os

print(os.environ.get('GOOGLE_APPLICATION_CREDENTIALS'))

def ocr_google_vision(image_path, language_hints=None):
    """
    OCR an image using Google Vision API.
    :param image_path: Path to the image file
    :param language_hints: list of language codes (e.g. ["my"]) to hint to the API
    :return: detected text (string)
    """
    client = vision.ImageAnnotatorClient()

    with io.open(image_path, 'rb') as image_file:
        content = image_file.read()

    image = vision.Image(content=content)

    # You can choose TEXT_DETECTION or DOCUMENT_TEXT_DETECTION depending on your input
    response = client.document_text_detection(image=image, image_context={
        "language_hints": language_hints or []
    })

    if response.error.message:
        raise Exception(f"API Error: {response.error.message}")

    # The full text detected
    text = response.full_text_annotation.text
    return text

if __name__ == "__main__":
    # Example usage
    img_path = 'mm.png'
    # Try hinting Myanmar
    detected = ocr_google_vision(img_path, language_hints=["my"])
    print("Detected text:")
    print(detected)

    # Optionally save to file
    with open('google_vision_output.txt', 'w', encoding='utf-8') as f:
        f.write(detected)
