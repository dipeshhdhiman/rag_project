from fastapi import FastAPI, File, UploadFile, HTTPException
from pydantic_models import QueryInput, QueryResponse, DocumentInfo, DeleteFileRequest
from rag_chain_utils import get_rag_chain
from db_utils import insert_application_logs, get_chat_history, get_all_documents, insert_document_record, delete_document_record
from chroma_utils import index_document_to_chroma, delete_doc_from_chroma
from fastapi.middleware.cors import CORSMiddleware
import os
import uuid
import logging
import shutil
from typing import List
from dotenv import load_dotenv
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi import Request
load_dotenv()


logging.basicConfig(filename='app.log', level=logging.INFO)

# Initialize FastAPI app
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Hello, FastAPI!"}

@app.post("/chat", response_model=QueryResponse)
def chat(query_input: QueryInput):
    session_id = query_input.session_id or str(uuid.uuid4())
    logging.info(f"Session ID: {session_id}, User Query: {query_input.question}, Model: {query_input.model.value}")

    chat_history = get_chat_history(session_id)
    rag_chain = get_rag_chain(query_input.model.value)
    try:
        result = rag_chain.invoke({
            "input": query_input.question,
            "chat_history": chat_history
        })
        answer = result.get('answer', None)
        if answer is None:
            logging.error(f"RAG chain did not return an 'answer' key. Output: {result}")
            raise HTTPException(status_code=500, detail="RAG chain did not return an answer.")
    except Exception as e:
        logging.exception("Error during RAG chain invocation")
        raise HTTPException(status_code=500, detail=f"Error during RAG chain invocation: {str(e)}")

    insert_application_logs(session_id, query_input.question, answer, query_input.model.value)
    logging.info(f"Session ID: {session_id}, AI Response: {answer}")
    return QueryResponse(answer=answer, session_id=session_id, model=query_input.model)




@app.post("/upload")
def upload_and_index_document(file: UploadFile = File(...)):
    allowed_extensions = ['.pdf', '.docx', '.html']
    filename = file.filename or ""
    file_extension = os.path.splitext(filename)[1].lower()

    if file_extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed types are: {', '.join(allowed_extensions)}"
        )

    temp_file_path = f"temp_{filename}"

    try:
        # Save uploaded file to temp path
        with open(temp_file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Insert document record into database
        file_id = insert_document_record(filename)
        if file_id is None:
            raise HTTPException(
                status_code=500,
                detail=f"Failed to insert document record for {filename}."
            )

        # Index document into Chroma
        success = index_document_to_chroma(temp_file_path, file_id)

        if success:
            return {
                "message": f"File {filename} has been successfully uploaded and indexed.",
                "file_id": file_id
            }
        else:
            delete_document_record(file_id)
            raise HTTPException(
                status_code=500,
                detail=f"Failed to index {filename}."
            )
    finally:
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)


@app.get("/list-docs", response_model=List[DocumentInfo])
def list_documents():
    return get_all_documents()


@app.post("/delete-doc")
def delete_document(request: DeleteFileRequest):
    chroma_delete_success = delete_doc_from_chroma(request.file_id)

    if chroma_delete_success:
        db_delete_success = delete_document_record(request.file_id)
        if db_delete_success:
            return {
                "message": f"Successfully deleted document with file_id {request.file_id} from the system."
            }
        else:
            return {
                "error": f"Deleted from Chroma but failed to delete document with file_id {request.file_id} from the database."
            }
    else:
        return {
            "error": f"Failed to delete document with file_id {request.file_id} from Chroma."
        }

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={
            "detail": "Invalid input. Valid model names are: 'gpt-3.5-turbo', 'gpt-4o-mini'.",
            "errors": exc.errors(),
        },
    )