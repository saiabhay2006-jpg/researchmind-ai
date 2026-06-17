from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Request
from utils.auth import get_current_user
from services.ingestion import ingest_pdf
from datetime import datetime, timezone
import os
import uuid

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload")
async def upload_pdf(
    request: Request,
    file: UploadFile = File(...),
    email: str = Depends(get_current_user),
):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    # Save file
    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/{uuid.uuid4()}_{file.filename}"
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)

    try:
        # Ingest PDF
        result = ingest_pdf(file_path, email)

        # Save doc metadata to MongoDB
        db = request.app.state.db
        doc = {
            "user_id": email,
            "filename": file.filename,
            "file_path": file_path,
            "chunks": result.get("chunks", 0),
            "pages": result.get("pages", 0),
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
            "summary": "",
        }
        insert_result = await db["documents"].insert_one(doc)
        doc["id"] = str(insert_result.inserted_id)

        return {
            "id": doc["id"],
            "filename": file.filename,
            "chunks": result.get("chunks", 0),
            "pages": result.get("pages", 0),
            "message": "Document ingested successfully",
        }
    except Exception as e:
        # Clean up file on failure
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=500, detail=f"Failed to process PDF: {str(e)}"
        )


@router.get("/")
async def list_documents(
    request: Request, email: str = Depends(get_current_user)
):
    db = request.app.state.db
    docs = []
    async for doc in db["documents"].find({"user_id": email}).sort(
        "uploaded_at", -1
    ):
        docs.append(
            {
                "id": str(doc["_id"]),
                "filename": doc["filename"],
                "chunks": doc.get("chunks", 0),
                "pages": doc.get("pages", 0),
                "uploaded_at": doc.get("uploaded_at", ""),
                "summary": doc.get("summary", ""),
            }
        )
    return docs


@router.delete("/{doc_id}")
async def delete_document(
    doc_id: str,
    request: Request,
    email: str = Depends(get_current_user),
):
    from bson import ObjectId

    db = request.app.state.db
    doc = await db["documents"].find_one(
        {"_id": ObjectId(doc_id), "user_id": email}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete file
    if os.path.exists(doc.get("file_path", "")):
        os.remove(doc["file_path"])

    await db["documents"].delete_one({"_id": ObjectId(doc_id)})
    return {"message": "Document deleted"}
