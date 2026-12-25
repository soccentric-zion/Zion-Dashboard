# Zion Dashboard contract tests
#
# Browser-free Python tests of the REST/SSE contract the Dashboard relies on.
# Bring your own running Server. Run tests also need a connected board (a
# Zion-Client); without one they are skipped.
#
# Usage:
#   make setup                                  # create uv venv and install deps
#   ZION_ADMIN_PASSWORD=... make test           # against http://localhost:8080
#   ZION_ADMIN_PASSWORD=... ZION_SERVER_URL=http://... make test
#   ZION_ADMIN_PASSWORD=... make test-smoke     # fast read-only checks

SHELL := /bin/bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := test

UV ?= uv
VENV ?= .venv
INSTALL_STAMP := $(VENV)/.stamps/installed
ZION_SERVER_URL ?= http://localhost:8080
export ZION_SERVER_URL

.PHONY: setup test test-smoke lint clean distclean

setup: $(INSTALL_STAMP) ## Create uv venv + install deps

$(VENV)/bin/python:
	@$(UV) venv $(VENV)

$(INSTALL_STAMP): $(VENV)/bin/python pyproject.toml
	@$(UV) pip install --python $(VENV)/bin/python pytest pytest-timeout ruff httpx
	@mkdir -p $(@D) && touch $@

test: $(INSTALL_STAMP) ## Run all contract tests against the Server
	@$(VENV)/bin/python -m pytest tests -v -rs

test-smoke: $(INSTALL_STAMP) ## Run only smoke tests (fast)
	@$(VENV)/bin/python -m pytest tests -v -m smoke

lint: $(INSTALL_STAMP) ## Lint test code
	@$(VENV)/bin/python -m ruff check tests

clean: ## Remove artefacts
	@rm -rf .pytest_cache
	@find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true

distclean: clean ## Remove venv too
	@rm -rf $(VENV)
