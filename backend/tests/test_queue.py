from app.models import ReviewItem, Status, RiskLevel, CustomerTier
from app.queue import get_active_queue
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


def test_active_queue_excludes_approved():
    items = [make_item(id="RV-001", status=Status.approved), make_item(id="RV-002", status=Status.unassigned)]
    result = get_active_queue(items)
    assert len(result) == 1
    assert result[0].id == "RV-002"


def test_active_queue_excludes_rejected():
    items = [make_item(id="RV-001", status=Status.rejected), make_item(id="RV-002", status=Status.in_review)]
    result = get_active_queue(items)
    assert len(result) == 1
    assert result[0].id == "RV-002"


def test_active_queue_excludes_escalated():
    items = [make_item(id="RV-001", status=Status.escalated), make_item(id="RV-002", status=Status.unassigned)]
    result = get_active_queue(items)
    assert len(result) == 1
    assert result[0].id == "RV-002"


def test_active_queue_includes_unassigned_and_in_review():
    items = [make_item(id="RV-001", status=Status.unassigned), make_item(id="RV-002", status=Status.in_review)]
    result = get_active_queue(items)
    assert len(result) == 2


def test_queue_orders_high_risk_first():
    items = [
        make_item(id="RV-low", risk_level=RiskLevel.low),
        make_item(id="RV-high", risk_level=RiskLevel.high),
        make_item(id="RV-med", risk_level=RiskLevel.medium),
    ]
    result = get_active_queue(items)
    assert [i.id for i in result] == ["RV-high", "RV-med", "RV-low"]


def test_queue_orders_priority_tier_before_standard_within_same_risk():
    items = [
        make_item(id="RV-std", risk_level=RiskLevel.medium, customer_tier=CustomerTier.standard),
        make_item(id="RV-pri", risk_level=RiskLevel.medium, customer_tier=CustomerTier.priority),
    ]
    result = get_active_queue(items)
    assert result[0].id == "RV-pri"


def test_queue_orders_older_items_first_within_same_bucket():
    items = [
        make_item(id="RV-newer", submitted_at=datetime(2026, 4, 3)),
        make_item(id="RV-older", submitted_at=datetime(2026, 4, 1)),
    ]
    result = get_active_queue(items)
    assert result[0].id == "RV-older"


def test_queue_combined_ordering():
    items = [
        make_item(id="RV-A", risk_level=RiskLevel.high, customer_tier=CustomerTier.standard, submitted_at=datetime(2026, 4, 1)),
        make_item(id="RV-B", risk_level=RiskLevel.high, customer_tier=CustomerTier.priority, submitted_at=datetime(2026, 4, 2)),
        make_item(id="RV-C", risk_level=RiskLevel.medium, customer_tier=CustomerTier.priority, submitted_at=datetime(2026, 4, 1)),
    ]
    result = get_active_queue(items)
    assert [i.id for i in result] == ["RV-B", "RV-A", "RV-C"]
