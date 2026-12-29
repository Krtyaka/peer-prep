from app.models.notification import Notification

def notify(db, recipient_id: int, type: str, title: str, message: str,
           destination: str = "Overview", actor_id: int | None = None,
           entity_id: int | None = None):
    if recipient_id == actor_id:
        return None
    item = Notification(recipient_id=recipient_id, actor_id=actor_id, type=type,
                        title=title, message=message, destination=destination,
                        entity_id=entity_id, is_read=False)
    db.add(item)
    return item
