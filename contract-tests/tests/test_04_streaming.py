"""Contract: the live run stream, GET /api/v1/runs/{id}/stream.

Unnamed messages with a `type`: run.start, result, run.complete. EventSource
cannot send headers, so the token goes in the address.
"""
from __future__ import annotations

import threading
import time
import uuid

import httpx
import pytest
from conftest import OVER, Board, read_stream

pytestmark = pytest.mark.streaming

SHORT = {"interval_ms": 500, "duration_ms": 3000, "run_forever": False}


@pytest.fixture
def stream_url(server_url: str, token: str):
    return lambda run_id: f"{server_url}/api/v1/runs/{run_id}/stream?access_token={token}"


def check(events: list[dict]) -> list[str]:
    """One complete run, in order. Returns the ids of its results."""
    kinds = [e["type"] for e in events]
    assert kinds[0] == "run.start"
    assert kinds[-1] == "run.complete"
    assert events[0]["modules"] == ["gpio"]
    assert events[-1]["run"]["status"] in OVER
    ids = list(dict.fromkeys(e["id"] for e in events if e["type"] == "result"))
    assert ids, "no result on the stream"
    assert events[-1]["total"] == len(ids)
    return ids


def test_live_viewer(board: Board, stream_url) -> None:
    run = board.run("long_run", SHORT)
    check(read_stream(stream_url(run["id"])))


def test_two_viewers(board: Board, stream_url) -> None:
    run = board.run("long_run", SHORT)
    seen: list[list[dict]] = []
    viewers = [threading.Thread(target=lambda: seen.append(read_stream(stream_url(run["id"]))))
               for _ in range(2)]
    for v in viewers:
        v.start()
    for v in viewers:
        v.join(timeout=40)
    assert len(seen) == 2
    assert sorted(check(seen[0])) == sorted(check(seen[1]))


def test_late_viewer_gets_the_stored_results(board: Board, stream_url) -> None:
    run = board.run()
    board.wait(run["id"])
    time.sleep(0.5)
    ids = check(read_stream(stream_url(run["id"])))
    stored = board.http.get(f"/api/v1/runs/{run['id']}/results", params={"limit": 500}).json()
    assert sorted(ids) == sorted(r["id"] for r in stored["results"])


def test_stream_of_an_unknown_run(stream_url) -> None:
    assert httpx.get(stream_url(uuid.uuid4())).status_code == 404


def test_stream_needs_a_token(server_url: str) -> None:
    assert httpx.get(f"{server_url}/api/v1/runs/{uuid.uuid4()}/stream").status_code == 401
