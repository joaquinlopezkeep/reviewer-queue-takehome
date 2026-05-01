import json
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .models import ReviewItem
from .queue import get_active_queue
from .workflow import perform_action, WorkflowError

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CURRENT_REVIEWER = "alex"
_DATA_PATH = Path(__file__).parent.parent.parent / "data" / "review_items.json"

_items: list[ReviewItem] = []


def _reset_items() -> None:
    global _items
    with open(_DATA_PATH) as f:
        _items = [ReviewItem(**item) for item in json.load(f)]


_reset_items()


@app.get("/items")
def list_items() -> list[ReviewItem]:
    return get_active_queue(_items)


@app.get("/items/{item_id}")
def get_item(item_id: str) -> ReviewItem:
    for item in _items:
        if item.id == item_id:
            return item
    raise HTTPException(status_code=404, detail="Item not found")


class ActionRequest(BaseModel):
    action: str


@app.post("/items/{item_id}/action")
def perform_item_action(item_id: str, body: ActionRequest) -> ReviewItem:
    global _items
    for i, item in enumerate(_items):
        if item.id == item_id:
            try:
                updated = perform_action(item, body.action, CURRENT_REVIEWER)
                _items[i] = updated
                return updated
            except WorkflowError as e:
                raise HTTPException(status_code=422, detail=str(e))
    raise HTTPException(status_code=404, detail="Item not found")
