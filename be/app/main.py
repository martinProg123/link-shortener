import os, hashlib, secrets, io, base64, qrcode
from fastapi import FastAPI, Depends
from fastapi.exceptions import HTTPException
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl, constr
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db import engine, SessionLocal
from app.models import Base, ShortUrl

MAXBASE62LEN = 4
Base62Code = constr(min_length=MAXBASE62LEN, max_length=MAXBASE62LEN, pattern=rf"^[0-9A-Za-z]{{{MAXBASE62LEN}}}$")
frontend_port = os.getenv("FRONTEND_PORT", "4501")
backend_port = os.getenv("PORT", "4500")
base62CharSet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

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
    strUrl = str(payload.url)

    existing = db.query(ShortUrl).filter(ShortUrl.url == strUrl).first()
    if existing:
        return {"shorturl": f"http://localhost:{backend_port}/{existing.shorturl}"}

    # retry in case of race condition
    max_retries = 5
    for attempt in range(max_retries):
        salt = secrets.token_hex(8) if attempt > 0 else ""
        base62String = hash_to_b62(strUrl + salt)

        try:
            # with db.begin():
            db.add(ShortUrl(shorturl=base62String, url=strUrl))
            db.commit()
            break  # success
        except IntegrityError:
            # Lost the race: another request inserted same code.
            # Context manager already rolled back.
            if attempt == max_retries - 1:
                raise HTTPException(500, "Could not generate unique short URL, try again later")
            continue

    return {"shorturl": f"http://localhost:{backend_port}/{base62String}"}


@app.post("/genQR")
def gen_qr(payload: ShortenRequest):
    qrcodeB64 = ''
    try:
        img = qrcode.make(str(payload.url))
        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        qrcodeB64 = base64.b64encode(buffer.getvalue()).decode()
    except Exception:
        raise HTTPException(500, "Could not generate qr code, try again later")
    return {"qr_base64": qrcodeB64}

@app.get("/{short_code}")
def redirect_short_url(short_code: Base62Code, db: Session = Depends(get_db)):
    row = db.query(ShortUrl).filter(ShortUrl.shorturl == short_code).first()
    if row is None:
        raise HTTPException(status_code=404, detail="Short URL not found")
    return RedirectResponse(url = row.url, status_code=302)


def hash_to_b62(strUrl:str):
    base62String = ''
    digestBit = hashlib.sha224(strUrl.encode()).digest()
    digestBigInt = int.from_bytes(digestBit, 'big')

    while digestBigInt != 0:
        base62String += base62CharSet[digestBigInt % len(base62CharSet)]
        digestBigInt = digestBigInt // len(base62CharSet)
    
    if len(base62String) < MAXBASE62LEN:
        base62String = base62String.zfill(MAXBASE62LEN)
    elif len(base62String) > MAXBASE62LEN:
        base62String = base62String[:MAXBASE62LEN]

    # prevent digestBigInt == 0
    if not base62String:
        base62String = base62CharSet[-1] * MAXBASE62LEN
    return base62String