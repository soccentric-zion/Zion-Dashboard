"""Contract: retention settings and saved configs."""
from __future__ import annotations

import httpx
import pytest
from conftest import Board

pytestmark = pytest.mark.settings


# SettingsController reads and writes through Drogon's own database client, which
# the server never sets up: the PUT answers 200 and saves nothing. Strict, so this
# mark has to be removed once the server is fixed.
@pytest.mark.xfail(strict=True, reason="the server does not save retention settings")
def test_retention_round_trip(http: httpx.Client) -> None:
    original = http.get("/api/v1/settings/retention").json()
    # The settings page reads these exact keys.
    assert isinstance(original["retention_days"], int)
    assert isinstance(original["max_run_results"], int)
    try:
        changed = {"retention_days": original["retention_days"] + 1, "max_run_results": 1234}
        r = http.put("/api/v1/settings/retention", json=changed)
        assert r.status_code == 200
        assert r.json() == changed
        assert http.get("/api/v1/settings/retention").json() == changed
    finally:
        http.put("/api/v1/settings/retention", json=original)


def test_saved_config_is_listed(http: httpx.Client) -> None:
    config_id = Board(http).config("single_shot")
    configs = http.get("/api/v1/configs").json()["configs"]
    assert config_id in [c["id"] for c in configs]
