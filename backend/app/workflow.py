from .models import ReviewItem, Status


class WorkflowError(Exception):
    pass


def claim(item: ReviewItem, reviewer: str) -> ReviewItem:
    if item.status != Status.unassigned:
        raise WorkflowError(f"Cannot claim item with status '{item.status}'")
    return item.model_copy(update={"status": Status.in_review, "assigned_reviewer": reviewer})


def approve(item: ReviewItem) -> ReviewItem:
    if item.status != Status.in_review:
        raise WorkflowError(f"Cannot approve item with status '{item.status}'")
    return item.model_copy(update={"status": Status.approved})


def reject(item: ReviewItem) -> ReviewItem:
    if item.status != Status.in_review:
        raise WorkflowError(f"Cannot reject item with status '{item.status}'")
    return item.model_copy(update={"status": Status.rejected})


def escalate(item: ReviewItem) -> ReviewItem:
    if item.status != Status.in_review:
        raise WorkflowError(f"Cannot escalate item with status '{item.status}'")
    return item.model_copy(update={"status": Status.escalated})


def perform_action(item: ReviewItem, action: str, reviewer: str = "alex") -> ReviewItem:
    handlers = {
        "claim": lambda: claim(item, reviewer),
        "approve": lambda: approve(item),
        "reject": lambda: reject(item),
        "escalate": lambda: escalate(item),
    }
    if action not in handlers:
        raise WorkflowError(f"Unknown action '{action}'")
    return handlers[action]()
