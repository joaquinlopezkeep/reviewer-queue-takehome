import pytest
from app.models import ReviewItem, Status, RiskLevel, CustomerTier
from app.workflow import claim, approve, reject, escalate, perform_action, WorkflowError
from datetime import datetime


def make_item(**kwargs):
    defaults = {
        "id": "RV-0001",
        "title": "Test item",
        "submitted_at": datetime(2026, 4, 1),
        "risk_level": RiskLevel.low,
        "customer_tier": CustomerTier.standard,
        "status": Status.unassigned,
        "assigned_reviewer": None,
        "notes_count": 0,
        "summary": "A test item",
    }
    defaults.update(kwargs)
    return ReviewItem(**defaults)


def test_claim_moves_unassigned_to_in_review():
    result = claim(make_item(status=Status.unassigned), "alex")
    assert result.status == Status.in_review


def test_claim_records_reviewer():
    result = claim(make_item(status=Status.unassigned), "morgan")
    assert result.assigned_reviewer == "morgan"


def test_claim_in_review_raises():
    with pytest.raises(WorkflowError):
        claim(make_item(status=Status.in_review), "alex")


def test_claim_terminal_raises():
    for status in [Status.approved, Status.rejected, Status.escalated]:
        with pytest.raises(WorkflowError):
            claim(make_item(status=status), "alex")


def test_approve_in_review():
    result = approve(make_item(status=Status.in_review))
    assert result.status == Status.approved


def test_approve_unassigned_raises():
    with pytest.raises(WorkflowError):
        approve(make_item(status=Status.unassigned))


def test_approve_terminal_raises():
    for status in [Status.approved, Status.rejected, Status.escalated]:
        with pytest.raises(WorkflowError):
            approve(make_item(status=status))


def test_reject_in_review():
    result = reject(make_item(status=Status.in_review))
    assert result.status == Status.rejected


def test_reject_unassigned_raises():
    with pytest.raises(WorkflowError):
        reject(make_item(status=Status.unassigned))


def test_escalate_in_review():
    result = escalate(make_item(status=Status.in_review))
    assert result.status == Status.escalated


def test_escalate_unassigned_raises():
    with pytest.raises(WorkflowError):
        escalate(make_item(status=Status.unassigned))


def test_perform_action_claim():
    result = perform_action(make_item(status=Status.unassigned), "claim", "alex")
    assert result.status == Status.in_review
    assert result.assigned_reviewer == "alex"


def test_perform_action_approve():
    result = perform_action(make_item(status=Status.in_review), "approve", "alex")
    assert result.status == Status.approved


def test_perform_action_reject():
    result = perform_action(make_item(status=Status.in_review), "reject", "alex")
    assert result.status == Status.rejected


def test_perform_action_escalate():
    result = perform_action(make_item(status=Status.in_review), "escalate", "alex")
    assert result.status == Status.escalated


def test_perform_action_unknown_raises():
    with pytest.raises(WorkflowError, match="Unknown action"):
        perform_action(make_item(status=Status.unassigned), "frobnicate", "alex")
