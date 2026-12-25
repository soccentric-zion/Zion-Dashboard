"""Contract: a run from config to results."""
from __future__ import annotations

import uuid

import httpx
import pytest
from conftest import Board

pytestmark = pytest.mark.runs


@pytest.mark.parametrize("mode", ["single_shot", "long_run", "monitoring", "event"])
def test_mode_round_trip(board: Board, mode: str) -> None:
    run = board.run(mode, {"interval_ms": 500, "duration_ms": 1000, "run_forever": False})
    assert run["mode"] == mode
    assert board.get(run["id"])["mode"] == mode
    board.wait(run["id"])


def test_run_keeps_its_selection_and_settings(board: Board) -> None:
    run = board.run(
        "event",
        {"interval_ms": 200, "duration_ms": 1000, "run_forever": False},
        condition={"expression": "temperature_c > 80"},
    )
    selection = board.get(run["id"])["selection"]
    assert selection["config_id"]
    assert (selection["interval_ms"], selection["duration_ms"]) == (200, 1000)
    assert selection["run_forever"] is False
    assert selection["modules"][0]["module_id"] == "gpio"
    assert selection["modules"][0]["condition"] == {"expression": "temperature_c > 80"}


def test_single_shot_finishes_with_results(board: Board) -> None:
    run = board.run()
    done = board.wait(run["id"])
    assert done["status"] in ("completed", "failed")
    body = board.http.get(f"/api/v1/runs/{run['id']}/results", params={"module_id": "gpio"}).json()
    assert body["results"], "a finished run has no results"
    first = body["results"][0]
    for key in ("id", "module_id", "test_id", "status", "timestamp", "metrics", "monitoring"):
        assert key in first
    assert first["status"].isupper()


def test_runs_list(board: Board) -> None:
    run = board.run()
    body = board.http.get("/api/v1/runs", params={"limit": 200}).json()
    listed = next(r for r in body["runs"] if r["id"] == run["id"])
    # A module page shows only the runs whose selection has that module.
    assert listed["selection"]["modules"][0]["module_id"] == "gpio"


def test_cancel(board: Board) -> None:
    run = board.run("long_run", {"interval_ms": 200, "run_forever": True})
    assert board.http.post(f"/api/v1/runs/{run['id']}/cancel").status_code == 200
    assert board.wait(run["id"])["status"] == "cancelled"


def test_unknown_run_is_not_found(http: httpx.Client) -> None:
    assert http.get(f"/api/v1/runs/{uuid.uuid4()}").status_code == 404
