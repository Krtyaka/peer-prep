from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_student
from app.database.session import get_db
from app.dsa.peer_graph import PeerGraph
from app.models.connection import ConnectionRequest
from app.models.student import Student
from app.notifications import notify

router = APIRouter(prefix="/connections", tags=["Connections"])


class PeerSummary(BaseModel):
    id: int
    full_name: str
    university: str | None = None
    course: str | None = None


class ConnectionRequestRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    sender_id: int
    receiver_id: int
    status: str
    created_at: datetime
    updated_at: datetime
    sender: PeerSummary | None = None
    receiver: PeerSummary | None = None


class ConnectionRead(BaseModel):
    id: int
    full_name: str
    university: str | None = None
    course: str | None = None


class NetworkRead(BaseModel):
    traversal: Literal["bfs", "dfs"]
    student_ids: list[int]
    reachable_peers: list[PeerSummary]


def _peer(student: Student) -> PeerSummary:
    return PeerSummary(
        id=student.id,
        full_name=student.full_name,
        university=student.university,
        course=student.course,
    )


def _request_read(item: ConnectionRequest, db: Session) -> ConnectionRequestRead:
    sender = db.get(Student, item.sender_id)
    receiver = db.get(Student, item.receiver_id)
    return ConnectionRequestRead(
        id=item.id,
        sender_id=item.sender_id,
        receiver_id=item.receiver_id,
        status=item.status,
        created_at=item.created_at,
        updated_at=item.updated_at,
        sender=_peer(sender) if sender else None,
        receiver=_peer(receiver) if receiver else None,
    )


def _accepted_graph(db: Session) -> PeerGraph:
    graph = PeerGraph()
    for student_id, in db.query(Student.id).filter(Student.is_active.is_(True)).all():
        graph.add_vertex(student_id)
    accepted = db.query(ConnectionRequest).filter(ConnectionRequest.status == "ACCEPTED").all()
    for request in accepted:
        graph.add_edge(request.sender_id, request.receiver_id)
    return graph


def _get_request_for_receiver(
    request_id: int, student: Student, db: Session
) -> ConnectionRequest:
    item = db.get(ConnectionRequest, request_id)
    if item is None or item.receiver_id != student.id:
        raise HTTPException(status_code=404, detail="Connection request not found.")
    if item.status != "PENDING":
        raise HTTPException(status_code=409, detail="This request is no longer pending.")
    return item


@router.post("/requests/{receiver_id}", response_model=ConnectionRequestRead, status_code=201)
def send_request(
    receiver_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    if receiver_id == student.id:
        raise HTTPException(status_code=400, detail="You cannot send a connection request to yourself.")

    receiver = db.get(Student, receiver_id)
    if receiver is None or not receiver.is_active:
        raise HTTPException(status_code=404, detail="Student not found.")

    existing_connection = db.query(ConnectionRequest).filter(
        ConnectionRequest.status == "ACCEPTED",
        or_(
            (ConnectionRequest.sender_id == student.id) & (ConnectionRequest.receiver_id == receiver_id),
            (ConnectionRequest.sender_id == receiver_id) & (ConnectionRequest.receiver_id == student.id),
        ),
    ).first()
    if existing_connection:
        raise HTTPException(status_code=409, detail="You are already connected.")

    pending = db.query(ConnectionRequest).filter(
        ConnectionRequest.status == "PENDING",
        or_(
            (ConnectionRequest.sender_id == student.id) & (ConnectionRequest.receiver_id == receiver_id),
            (ConnectionRequest.sender_id == receiver_id) & (ConnectionRequest.receiver_id == student.id),
        ),
    ).first()
    if pending:
        raise HTTPException(status_code=409, detail="A pending request already exists between you.")

    item = ConnectionRequest(sender_id=student.id, receiver_id=receiver_id, status="PENDING")
    db.add(item)
    db.flush()
    notify(db, receiver.id, "connection_request", "New connection request", f"{student.full_name} would like to connect with you.", "Connections", student.id, item.id)
    db.commit()
    db.refresh(item)
    return _request_read(item, db)


@router.get("/requests/incoming", response_model=list[ConnectionRequestRead])
def incoming_requests(
    student: Student = Depends(get_current_student), db: Session = Depends(get_db)
):
    items = db.query(ConnectionRequest).filter(
        ConnectionRequest.receiver_id == student.id,
        ConnectionRequest.status == "PENDING",
    ).order_by(ConnectionRequest.created_at.desc()).all()
    return [_request_read(item, db) for item in items]


@router.get("/requests/outgoing", response_model=list[ConnectionRequestRead])
def outgoing_requests(
    student: Student = Depends(get_current_student), db: Session = Depends(get_db)
):
    items = db.query(ConnectionRequest).filter(
        ConnectionRequest.sender_id == student.id,
        ConnectionRequest.status == "PENDING",
    ).order_by(ConnectionRequest.created_at.desc()).all()
    return [_request_read(item, db) for item in items]


@router.post("/requests/{request_id}/accept", response_model=ConnectionRequestRead)
def accept_request(
    request_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    item = _get_request_for_receiver(request_id, student, db)
    item.status = "ACCEPTED"
    item.updated_at = datetime.now(timezone.utc)
    notify(db, item.sender_id, "connection_accepted", "Connection request accepted", f"{student.full_name} accepted your connection request.", "Connections", student.id, item.id)
    db.commit()
    db.refresh(item)
    return _request_read(item, db)


@router.post("/requests/{request_id}/reject", response_model=ConnectionRequestRead)
def reject_request(
    request_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    item = _get_request_for_receiver(request_id, student, db)
    item.status = "REJECTED"
    item.updated_at = datetime.now(timezone.utc)
    notify(db, item.sender_id, "connection_rejected", "Connection request declined", f"{student.full_name} declined your connection request.", "Connections", student.id, item.id)
    db.commit()
    db.refresh(item)
    return _request_read(item, db)


@router.delete("/requests/{request_id}", status_code=204)
def cancel_request(
    request_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    item = db.get(ConnectionRequest, request_id)
    if item is None or item.sender_id != student.id:
        raise HTTPException(status_code=404, detail="Outgoing request not found.")
    if item.status != "PENDING":
        raise HTTPException(status_code=409, detail="Only pending requests can be cancelled.")
    item.status = "CANCELLED"
    item.updated_at = datetime.now(timezone.utc)
    db.commit()


@router.get("", response_model=list[ConnectionRead])
def list_connections(
    student: Student = Depends(get_current_student), db: Session = Depends(get_db)
):
    graph = _accepted_graph(db)
    peer_ids = graph.neighbors(student.id)
    if not peer_ids:
        return []
    peers = db.query(Student).filter(Student.id.in_(peer_ids), Student.is_active.is_(True)).all()
    by_id = {peer.id: peer for peer in peers}
    return [
        ConnectionRead(
            id=peer_id,
            full_name=by_id[peer_id].full_name,
            university=by_id[peer_id].university,
            course=by_id[peer_id].course,
        )
        for peer_id in peer_ids if peer_id in by_id
    ]


@router.delete("/{peer_id}", status_code=204)
def disconnect(
    peer_id: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    item = db.query(ConnectionRequest).filter(
        ConnectionRequest.status == "ACCEPTED",
        or_(
            (ConnectionRequest.sender_id == student.id) & (ConnectionRequest.receiver_id == peer_id),
            (ConnectionRequest.sender_id == peer_id) & (ConnectionRequest.receiver_id == student.id),
        ),
    ).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Connection not found.")
    item.status = "CANCELLED"
    item.updated_at = datetime.now(timezone.utc)
    db.commit()


@router.get("/network/{traversal}", response_model=NetworkRead)
def traverse_network(
    traversal: Literal["bfs", "dfs"],
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    """Return peers reachable through accepted connections, in BFS/DFS order."""
    graph = _accepted_graph(db)
    order = getattr(graph, traversal)(student.id)
    reachable_ids = [peer_id for peer_id in order if peer_id != student.id]
    peers = db.query(Student).filter(
        Student.id.in_(reachable_ids), Student.is_active.is_(True)
    ).all() if reachable_ids else []
    by_id = {peer.id: peer for peer in peers}
    return NetworkRead(
        traversal=traversal,
        student_ids=reachable_ids,
        reachable_peers=[_peer(by_id[peer_id]) for peer_id in reachable_ids if peer_id in by_id],
    )
