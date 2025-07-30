from pydantic import BaseModel, Field
from enum import Enum
from datetime import datetime
from typing import Optional

class ModelName(str, Enum):
    GPT_3_5_TURBO = "gpt-3.5-turbo"
    GPT_4_O_MINI = "gpt-4o-mini"

class QueryInput(BaseModel):
    question: str
    session_id: Optional[str]
    model: ModelName  


class QueryResponse(BaseModel):
    answer: str
    session_id: str
    model: ModelName

class DocumentInfo(BaseModel):
    id: int
    filename: str
    upload_timestamp: datetime

class DeleteFileRequest(BaseModel):
    file_id: int
