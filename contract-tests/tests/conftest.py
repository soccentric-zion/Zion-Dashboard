"""Shared fixtures for the Zion Server contract tests.

These tests run against a live Server (bring your own). Tests that start runs
also need a board (Zion-Client) connected to it, and are skipped without one.

Environment:
  ZION_SERVER_URL      base URL of the Server  (default: http://localhost:8080)
  ZION_ADMIN_USER      user to log in as       (default: admin)
  ZION_ADMIN_PASSWORD  that user's password    (required)
"""
from __future__ import annotations

import json
import os
import time

import httpx
import pytest

OVER = ("completed", "failed", "cancelled")


@pytest.fixture(scope="session")
def server_url() -> str:
    return os.environ.get("ZION_SERVER_URL", "http://localhost:8080").rstrip("/")


@pytest.fixture(scope="session")
def credentials() -> dict[str, str]:
    password = os.environ.get("ZION_ADMIN_PASSWORD")
    if not password:
        pytest.fail("set ZION_ADMIN_PASSWORD to the server's admin password")
    return {"username": os.environ.get("ZION_ADMIN_USER", "admin"), "password": password}


@pytest.fixture(scope="session")
def token(server_url: str, credentials: dict[str, str]) -> str:
    r = httpx.post(f"{server_url}/api/v1/auth/login", json=credentials, timeout=10.0)
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture(scope="session")
def http(server_url: str, token: str):
    """A logged-in client."""
    headers = {"Authorization": f"Bearer {token}"}
    with httpx.Client(base_url=server_url, headers=headers, timeout=10.0) as client:
        yield client


class Board:
    """Starts runs the way the Dashboard does: save a config, then run it."""

    def __init__(self, http: httpx.Client) -> None:
        self.http = http
        self.started: list[str] = []

    def config(self, mode: str, common: dict | None = None, **module) -> str:
        r = self.http.post("/api/v1/configs", json={
            "name": f"contract {mode}",
            "description": "made by the contract tests",
            "mode": mode,
            "common_config": {"source": "contract-test", **(common or {})},
            "modules": [{"module_id": "gpio", "config": {"test_names": []}, **module}],
        })
        assert r.status_code == 201, f"create config: {r.status_code} {r.text}"
        return r.json()["id"]

    def run(self, mode: str = "single_shot", common: dict | None = None, **module) -> dict:
        config_id = self.config(mode, common, **module)
        r = self.http.post("/api/v1/runs", json={"config_id": config_id, "mode": mode})
        if r.status_code == 409:
            pytest.skip(f"no board connected: {r.json().get('error')}")
        assert r.status_code == 201, f"create run: {r.status_code} {r.text}"
        run = r.json()
        self.started.append(run["id"])
        return run

    def get(self, run_id: str) -> dict:
        r = self.http.get(f"/api/v1/runs/{run_id}")
        assert r.status_code == 200, f"get run: {r.status_code} {r.text}"
        return r.json()

    def wait(self, run_id: str, seconds: float = 30) -> dict:
        deadline = time.monotonic() + seconds
        while (run := self.get(run_id))["status"] not in OVER:
            assert time.monotonic() < deadline, f"run is still {run['status']}"
            time.sleep(0.2)
        return run


@pytest.fixture
def board(http: httpx.Client):
    b = Board(http)
    yield b
    for run_id in b.started:  # do not leave the board busy
        if b.get(run_id)["status"] not in OVER:
            b.http.post(f"/api/v1/runs/{run_id}/cancel")


def read_stream(url: str, seconds: float = 30) -> list[dict]:
    """The events of a run's stream, up to and including run.complete."""
    events: list[dict] = []
    deadline = time.monotonic() + seconds
    with httpx.stream("GET", url, timeout=seconds) as r:
        assert r.status_code == 200, f"stream: {r.status_code}"
        for line in r.iter_lines():
            assert not line.startswith("event:"), f"the stream uses unnamed messages: {line}"
            if line.startswith("data: "):
                events.append(json.loads(line.removeprefix("data: ")))
                if events[-1]["type"] == "run.complete":
                    return events
            assert time.monotonic() < deadline, "no run.complete on the stream"
    raise AssertionError("the stream ended without run.complete")
