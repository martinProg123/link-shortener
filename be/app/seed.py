from sqlalchemy import select
from app.db import SessionLocal, engine
from app.models import Base, ShortUrl

def seed():
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        existing = set(db.scalars(select(ShortUrl.shorturl)).all())
        rows = [
            ("Nti3", "https://www.youtube.com/"),
            ("yu8h", "https://fastapi.tiangolo.com/"),
        ]
        for shorturl, url in rows:
            if shorturl not in existing:
                db.add(ShortUrl(shorturl=shorturl, url=url))
        db.commit()

if __name__ == "__main__":
    seed()