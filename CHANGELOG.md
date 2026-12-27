# Changelog

Notable changes to this repository, newest first.

## Unreleased

- Add the proprietary license notice, contributing guide, security policy and this changelog.

## 2026-12-27

- Standardise README and add getting started guide and system diagram

## 2026-12-25

- Stop the server address overlapping its label
- Set the server address when the dashboard starts
- Expect the retention settings to be saved
- Fetch the newest results first
- Make the dashboard usable on a phone
- Fix the contract tests
- Keep the Start button visible on small screens
- Show charts for finished runs
- Show the latest result of a test
- Add CAN, RPU and FPGA tests to the dashboard
- Add a login page
- Show results live while a test runs
- Show the real server version
- Remove the update screens that did nothing
- Let the user set how long a run lasts
- Fix the run watching test
- Keep watching a run until it finishes
- Chart one named measurement at a time
- Make the start button and module switches behave
- Show only this module's previous runs
- Show skipped tests as skipped
- Match the dashboard test list to the board
- Fix the dashboard lint errors

## 2026-12-23

- Write the company name as SOCCENTRIC
- Switch license from MIT to AGPL-3.0, with a production license option

## 2026-12-04

- build: no-sudo setup; .basecamp.yml runs make only
- ci: install docker-buildx for BuildKit builds [skip ci]
- ci: set up Basecamp pipeline for a clean runner [skip ci]

## 2026-12-03

- Add Basecamp pipeline [skip ci]

## 2026-12-02

- build: make the Docker build the default make target

## 2026-12-01

- Initial public release of Zion-Dashboard
