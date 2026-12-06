import os

# Must be set BEFORE importing the app, so tests use a separate database file
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_create_and_list_task():
    response = client.post("/tasks", json={"title": "Write tests"})
    assert response.status_code == 201
    assert response.json()["title"] == "Write tests"

    response = client.get("/tasks")
    titles = [t["title"] for t in response.json()]
    assert "Write tests" in titles


def test_empty_title_rejected():
    response = client.post("/tasks", json={"title": ""})
    assert response.status_code == 422


def test_toggle_and_delete():
    task = client.post("/tasks", json={"title": "Temp"}).json()

    toggled = client.put(f"/tasks/{task['id']}/toggle")
    assert toggled.json()["done"] is True

    assert client.delete(f"/tasks/{task['id']}").status_code == 204
    assert client.get(f"/tasks/{task['id']}").status_code == 404


def test_toggle_missing_task_returns_404():
    response = client.put("/tasks/999999/toggle")
    assert response.status_code == 404