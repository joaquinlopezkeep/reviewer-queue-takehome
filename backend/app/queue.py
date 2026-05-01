from .models import ReviewItem, Status, RiskLevel, CustomerTier

TERMINAL_STATUSES = {Status.approved, Status.rejected, Status.escalated}

_RISK_ORDER = {RiskLevel.high: 0, RiskLevel.medium: 1, RiskLevel.low: 2}
_TIER_ORDER = {CustomerTier.priority: 0, CustomerTier.standard: 1}


def get_active_queue(items: list[ReviewItem]) -> list[ReviewItem]:
    active = [item for item in items if item.status not in TERMINAL_STATUSES]
    return sorted(active, key=lambda i: (
        _RISK_ORDER[i.risk_level],
        _TIER_ORDER[i.customer_tier],
        i.submitted_at,
    ))
