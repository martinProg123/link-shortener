import os
from fastapi import FastAPI, Depends
from fastapi.exceptions import HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, constr
from sqlalchemy.orm import Session
from sqlalchemy import select, insert
from app.db import engine, SessionLocal
from app.models import Base, ShortUrl

Base62Code = constr(min_length=4, max_length=4, regex=r"^[0-9A-Za-z]{4}$")
frontend_port = os.getenv("FRONTEND_PORT", "4501")


app = FastAPI()
# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"http://localhost:{frontend_port}"],
    # allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

    # optional: controlled seeding
    if os.getenv("SEED_ON_STARTUP") == "true":
        from app.seed import seed
        seed()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class ShortenRequest(BaseModel):
    url: HttpUrl


@app.post("/shorten")
def create_short_url(payload: ShortenRequest, db: Session = Depends(get_db)):
    # TODO: generate short code, save ShortUrl, and return it
    




@app.get("/{short_code}")
def redirect_short_url(short_code: Base62Code, db: Session = Depends(get_db)):
    # TODO: look up ShortUrl by short_code and redirect to original URL
    

    return {"url":''}
