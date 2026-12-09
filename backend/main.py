import os
from datetime import datetime
from typing import Optional

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import DateTime, Float, String, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./pond.db")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


class DuckRow(Base):
    __tablename__ = "ducks"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[Optional[str]] = mapped_column(String(40), nullable=True)
    note: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    duck_type: Mapped[str] = mapped_column(String(24), nullable=False)
    accessory: Mapped[str] = mapped_column(String(32), nullable=False, default="none")
    rx: Mapped[float] = mapped_column(Float, nullable=False, default=0.5)
    ry: Mapped[float] = mapped_column(Float, nullable=False, default=0.5)
    is_user: Mapped[bool] = mapped_column(default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class BottleRow(Base):
    __tablename__ = "bottles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    message: Mapped[str] = mapped_column(String(240), nullable=False)
    rx: Mapped[float] = mapped_column(Float, nullable=False, default=0.55)
    ry: Mapped[float] = mapped_column(Float, nullable=False, default=0.45)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Duck Pond API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class DuckCreate(BaseModel):
    id: str
    name: Optional[str] = None
    note: Optional[str] = None
    duck_type: str
    accessory: str = "none"
    rx: float = Field(default=0.5, ge=0.05, le=0.95)
    ry: float = Field(default=0.5, ge=0.05, le=0.95)
    is_user: bool = False


class BottleCreate(BaseModel):
    id: str
    message: str = Field(min_length=1, max_length=240)
    rx: float = Field(default=0.55, ge=0.05, le=0.95)
    ry: float = Field(default=0.45, ge=0.05, le=0.95)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/pond-state")
def get_pond_state(db: Session = Depends(get_db)):
    ducks = db.query(DuckRow).order_by(DuckRow.created_at.asc()).all()
    bottles = db.query(BottleRow).order_by(BottleRow.created_at.asc()).all()

    return {
        "ducks": [
            {
                "id": d.id,
                "name": d.name,
                "note": d.note,
                "duckType": d.duck_type,
                "accessory": d.accessory,
                "rx": d.rx,
                "ry": d.ry,
                "isUser": d.is_user,
            }
            for d in ducks
        ],
        "bottles": [
            {
                "id": b.id,
                "message": b.message,
                "rx": b.rx,
                "ry": b.ry,
            }
            for b in bottles
        ],
    }


@app.post("/ducks", status_code=201)
def create_duck(payload: DuckCreate, db: Session = Depends(get_db)):
    existing = db.query(DuckRow).filter(DuckRow.id == payload.id).first()
    if existing:
        existing.rx = payload.rx
        existing.ry = payload.ry
        db.commit()
        return {"id": existing.id, "updated": True}

    row = DuckRow(
        id=payload.id,
        name=payload.name,
        note=payload.note,
        duck_type=payload.duck_type,
        accessory=payload.accessory,
        rx=payload.rx,
        ry=payload.ry,
        is_user=payload.is_user,
    )
    db.add(row)
    db.commit()
    return {"id": row.id, "created": True}


@app.post("/bottles", status_code=201)
def create_bottle(payload: BottleCreate, db: Session = Depends(get_db)):
    row = BottleRow(
        id=payload.id,
        message=payload.message.strip(),
        rx=payload.rx,
        ry=payload.ry,
    )
    db.add(row)
    db.commit()
    return {"id": row.id, "created": True}