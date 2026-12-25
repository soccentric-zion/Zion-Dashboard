"""Contract: health, login, and the module list."""
from __future__ import annotations

import httpx
import pytest

pytestmark = pytest.mark.smoke


def test_health_needs_no_login(server_url: str) -> None:
    r = httpx.get(f"{server_url}/api/v1/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert r.json()["version"]  # shown on the dashboard


@pytest.mark.parametrize("path", ["/api/v1/runs", "/api/v1/modules", "/api/v1/logs"])
def test_data_needs_a_login(server_url: str, path: str) -> None:
    assert httpx.get(f"{server_url}{path}").status_code == 401


def test_wrong_password_is_refused(server_url: str) -> None:
    r = httpx.post(f"{server_url}/api/v1/auth/login",
                   json={"username": "nobody", "password": "not-the-password"})
    assert r.status_code == 401


def test_logout_ends_the_token(server_url: str, credentials: dict[str, str]) -> None:
    token = httpx.post(f"{server_url}/api/v1/auth/login", json=credentials).json()["token"]
    auth = {"Authorization": f"Bearer {token}"}
    assert httpx.get(f"{server_url}/api/v1/auth/me", headers=auth).status_code == 200
    assert httpx.post(f"{server_url}/api/v1/auth/logout", headers=auth).status_code == 200
    assert httpx.get(f"{server_url}/api/v1/auth/me", headers=auth).status_code == 401


def test_modules(http: httpx.Client) -> None:
    r = http.get("/api/v1/modules")
    assert r.status_code == 200
    modules = r.json()["modules"]
    assert modules, "the server lists no modules"
    for key in ("id", "name", "category", "config_type_url"):
        assert key in modules[0]
    one = http.get(f"/api/v1/modules/{modules[0]['id']}")
    assert one.status_code == 200
    assert one.json()["id"] == modules[0]["id"]
