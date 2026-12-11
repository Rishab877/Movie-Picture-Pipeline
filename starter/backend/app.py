from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

MOVIES = [
    {"id": "123", "title": "Top Gun: Maverick"},
    {"id": "456", "title": "Sonic the Hedgehog"},
    {"id": "789", "title": "A Quiet Place"},
]


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/movies")
@app.get("/movies/")
def movies():
    return jsonify({"movies": MOVIES})
