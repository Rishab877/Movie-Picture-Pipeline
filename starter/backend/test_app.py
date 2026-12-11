from app import app


def test_movies_endpoint_returns_200():
    with app.test_client() as client:
        response = client.get("/movies/")
        assert response.status_code == 200


def test_movies_endpoint_returns_json():
    with app.test_client() as client:
        response = client.get("/movies/")
        assert response.is_json


def test_movies_endpoint_returns_expected_titles():
    with app.test_client() as client:
        payload = client.get("/movies/").get_json()
        titles = [movie["title"] for movie in payload["movies"]]
        expected_titles = [
            "Top Gun: Maverick",
            "Sonic the Hedgehog",
            "A Quiet Place",
        ]
        assert titles == expected_titles


def test_health_endpoint_returns_ok():
    with app.test_client() as client:
        response = client.get("/health")
        assert response.status_code == 200
        assert response.get_json() == {"status": "ok"}
