import pytest
from fastapi.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


def test_list_items_returns_200(client):
    response = client.get("/items")
    assert response.status_code == 200


def test_list_items_excludes_terminal(client):
    terminal = {"approved", "rejected", "escalated"}
    for item in client.get("/items").json():
        assert item["status"] not in terminal


def test_list_items_sorted_by_urgency(client):
    items = client.get("/items").json()
    risk_order = {"high": 0, "medium": 1, "low": 2}
    tier_order = {"priority": 0, "standard": 1}
    for i in range(len(items) - 1):
        a, b = items[i], items[i + 1]
        key_a = (risk_order[a["risk_level"]], tier_order[a["customer_tier"]], a["submitted_at"])
        key_b = (risk_order[b["risk_level"]], tier_order[b["customer_tier"]], b["submitted_at"])
        assert key_a <= key_b


def test_get_item_by_id(client):
    response = client.get("/items/RV-1024")
    assert response.status_code == 200
    assert response.json()["id"] == "RV-1024"


def test_get_nonexistent_item_returns_404(client):
    assert client.get("/items/RV-9999").status_code == 404


def test_claim_unassigned_item(client):
    response = client.post("/items/RV-1024/action", json={"action": "claim"})
    assert response.status_code == 200
    result = response.json()
    assert result["status"] == "in_review"
    assert result["assigned_reviewer"] == "alex"


def test_claim_in_review_item_returns_422(client):
    assert client.post("/items/RV-1028/action", json={"action": "claim"}).status_code == 422


def test_approve_in_review_item(client):
    response = client.post("/items/RV-1028/action", json={"action": "approve"})
    assert response.status_code == 200
    assert response.json()["status"] == "approved"


def test_approve_unassigned_item_returns_422(client):
    assert client.post("/items/RV-1024/action", json={"action": "approve"}).status_code == 422


def test_unknown_action_returns_422(client):
    assert client.post("/items/RV-1024/action", json={"action": "frobnicate"}).status_code == 422


def test_action_on_nonexistent_item_returns_404(client):
    assert client.post("/items/RV-9999/action", json={"action": "claim"}).status_code == 404


def test_approved_item_excluded_from_active_queue(client):
    client.post("/items/RV-1028/action", json={"action": "approve"})
    ids = [i["id"] for i in client.get("/items").json()]
    assert "RV-1028" not in ids
