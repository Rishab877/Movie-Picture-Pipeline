FROM python:3.10-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    FLASK_APP=app.py

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    python3-dev \
    libpcre3-dev \
    && rm -rf /var/lib/apt/lists/*

COPY Pipfile /app/Pipfile
RUN pip install --no-cache-dir pipenv \
    && CFLAGS="-std=gnu17" pipenv install --system --skip-lock

COPY . /app

EXPOSE 5000
CMD ["uwsgi", "--http", ":5000", "--master", "--enable-threads", "--module", "app:app"]
