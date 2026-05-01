from pydantic import BaseModel
from typing import Optional
from enum import Enum
from datetime import datetime


class RiskLevel(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class CustomerTier(str, Enum):
    standard = "standard"
    priority = "priority"


class Status(str, Enum):
    unassigned = "unassigned"
    in_review = "in_review"
    approved = "approved"
    rejected = "rejected"
    escalated = "escalated"


class ReviewItem(BaseModel):
    id: str
    title: str
    submitted_at: datetime
    risk_level: RiskLevel
    customer_tier: CustomerTier
    status: Status
    assigned_reviewer: Optional[str]
    notes_count: int
    summary: str
