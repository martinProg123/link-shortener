from sqlalchemy import select
from app.db import SessionLocal, engine
from app.models import Base, ShortUrl

def seed():
    Base.metadata.create_all(bind=engine)

    with SessionLocal() as db:
        # cleanup duplicate
        rows = (
            db.query(ShortUrl)
            .order_by(ShortUrl.url, ShortUrl.created_at, ShortUrl.id, ShortUrl.shorturl)
            .all()
        )

        seen_urls = set()
        existing = set()
        to_delete = []

        for row in rows:
            if row.url in seen_urls:
                to_delete.append(row)
            else:
                seen_urls.add(row.url)
                existing.add(row.shorturl)

        for row in to_delete:
            db.delete(row)

# seeding
        # existing = set(db.scalars(select(ShortUrl.shorturl)).all())
        seedsRow = [
            ("Nti3", "https://www.youtube.com/"),
            ("yu8h", "https://fastapi.tiangolo.com/"),
        ]
        for shorturl, url in seedsRow:
            if shorturl not in existing:
                db.add(ShortUrl(shorturl=shorturl, url=url))
        db.commit()

if __name__ == "__main__":
    seed()