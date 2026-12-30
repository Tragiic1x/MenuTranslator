"""The web server: checks the upload, asks the translator, returns JSON."""

import io
import logging
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, FastAPI, Form, HTTPException, UploadFile
from PIL import Image

from .config import Settings
from .schemas import Language, MenuTranslation
from .translator import GeminiTranslator, TranslationError

MAX_IMAGE_BYTES = 8 * 1024 * 1024
MIME_TYPES = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp"}

logger = logging.getLogger("uvicorn.error")
app = FastAPI(title="Menu Translator")


@lru_cache
def get_translator() -> GeminiTranslator:
    """Create the real translator once. Tests replace this with a fake."""
    settings = Settings()
    if not settings.gemini_api_key:
        raise HTTPException(503, "The server has no Gemini API key yet.")
    return GeminiTranslator(settings.gemini_api_key, settings.gemini_model)


def detect_mime_type(data: bytes) -> str:
    """Look at the file's contents, because names and headers can be wrong."""
    try:
        with Image.open(io.BytesIO(data), formats=list(MIME_TYPES)) as image:
            image.verify()
            return MIME_TYPES[image.format]
    except Exception as error:
        raise HTTPException(415, "Please upload a JPEG, PNG or WebP photo.") from error


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/translate")
async def translate_menu(
    photo: UploadFile,
    translator: Annotated[GeminiTranslator, Depends(get_translator)],
    language: Annotated[Language, Form()] = "English",
) -> MenuTranslation:
    # Read one byte past the limit: enough to know the file is too big.
    data = await photo.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(413, "That photo is too large. The limit is 8 MB.")

    mime_type = detect_mime_type(data)
    try:
        return await translator.translate(data, mime_type, language)
    except TranslationError as error:
        logger.error("Translation failed: %s", error)
        raise HTTPException(502, "Could not translate the menu. Please try again.") from error
