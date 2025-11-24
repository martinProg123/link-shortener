FROM python:3.12-slim AS base
WORKDIR /app

RUN apt-get update && \
    apt-get install -y gcc libpq-dev && \
    rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ .

# Expose the port the container will listen on
EXPOSE 5000

# Default port if not overridden
ENV PORT=5000

# Use the env var in the command
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "$PORT"]