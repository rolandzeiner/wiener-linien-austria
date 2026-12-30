"""Tests for the integration setup/unload lifecycle.

Covers `async_unload_entry`'s reference-count teardown. Card registration
has its own tests in `test_card_registration.py`.
"""

from __future__ import annotations

import logging
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant

from custom_components.wiener_linien_austria.const import (
    ALERTS_REFRESH_UNSUB_KEY,
    BATCH_REGISTRY_KEY,
    CONF_DIVA,
    CONF_RBLS,
    DOMAIN,
    DOMAIN_LAST_CALL_KEY,
    ELEVATOR_INFO_KEY,
    ENTRY_COUNT_KEY,
    RESOURCES_REGISTERED_KEY,
    TRAFFIC_INFO_KEY,
)

from .conftest import make_entry as _make_entry


async def test_unload_last_entry_tears_down_domain_state(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Unloading the last entry cancels timers and drops in-memory caches.

    Without this teardown, HA keeps polling Wiener Linien for an integration
    the user has fully removed — invisible in dev, painful for users who
    reinstall and end up double-polling.
    """
    entry = _make_entry()
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    domain_data = hass.data[DOMAIN]
    # Setup attached the alert refresh timer + bumped the entry count.
    assert ALERTS_REFRESH_UNSUB_KEY in domain_data
    assert domain_data[ENTRY_COUNT_KEY] == 1

    # Seed a cache entry to verify it's dropped on last-entry unload.
    domain_data[TRAFFIC_INFO_KEY] = ["sentinel"]
    domain_data[ELEVATOR_INFO_KEY] = ["sentinel"]
    domain_data[DOMAIN_LAST_CALL_KEY] = "fake-ts"

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert domain_data[ENTRY_COUNT_KEY] == 0
    assert ALERTS_REFRESH_UNSUB_KEY not in domain_data
    for key in (
        TRAFFIC_INFO_KEY,
        ELEVATOR_INFO_KEY,
        DOMAIN_LAST_CALL_KEY,
    ):
        assert key not in domain_data, f"{key} should be dropped on last unload"


async def test_unload_with_remaining_entry_keeps_domain_state(
    hass: HomeAssistant, mock_fetch
) -> None:
    """When unloading isn't the *last* entry, domain timers must survive.

    A user removing one of two configured stops shouldn't kill the alerts
    refresh for the other one.
    """
    from homeassistant.config_entries import ConfigEntryState

    entry_a = _make_entry()
    entry_a.add_to_hass(hass)
    await hass.config_entries.async_setup(entry_a.entry_id)
    await hass.async_block_till_done()

    # Second entry — different DIVA so the unique_id check passes.
    entry_b = _make_entry({"diva": 60200123, "stop_name": "Schwarzenbergplatz"})
    entry_b.add_to_hass(hass)
    if entry_b.state is ConfigEntryState.NOT_LOADED:
        await hass.config_entries.async_setup(entry_b.entry_id)
        await hass.async_block_till_done()

    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 2

    assert await hass.config_entries.async_unload(entry_a.entry_id)
    await hass.async_block_till_done()

    # One entry remains → timer must still be live, count drops to 1.
    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 1
    assert ALERTS_REFRESH_UNSUB_KEY in hass.data[DOMAIN]


async def test_delete_then_readd_re_registers_resources(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Re-adding an entry after the last delete registers the cards again.

    Deleting the last entry removes the Lovelace resources of every card,
    and `async_setup` runs once per Home Assistant start, so the next first
    entry has to register them: `_ensure_domain_timers` does, once
    `_teardown_domain_state` has popped RESOURCES_REGISTERED_KEY.
    """
    entry = _make_entry()
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    # First boot: async_setup's register call already set the sentinel.
    assert hass.data[DOMAIN].get(RESOURCES_REGISTERED_KEY) is True

    # Unload + remove the last entry — async_remove_entry fires its
    # unregister, _teardown_domain_state pops the sentinel.
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert RESOURCES_REGISTERED_KEY not in hass.data.get(DOMAIN, {})

    # Re-add a fresh entry — different DIVA so unique_id is unique vs
    # whatever HA cached. Patch async_register to see the new first entry
    # call it.
    with patch(
        "custom_components.wiener_linien_austria.JSModuleRegistration.async_register",
        new_callable=AsyncMock,
    ) as register_mock:
        entry_new = _make_entry({"diva": 60200007, "stop_name": "Praterstern"})
        entry_new.add_to_hass(hass)
        await hass.config_entries.async_setup(entry_new.entry_id)
        await hass.async_block_till_done()

    # _ensure_domain_timers runs the register helper again after the previous
    # teardown popped the sentinel.
    register_mock.assert_awaited()
    # And the sentinel is re-flagged for the duration of this run so a
    # second entry add doesn't double-register.
    assert hass.data[DOMAIN].get(RESOURCES_REGISTERED_KEY) is True


async def test_setup_uses_no_deprecated_ha_api(
    hass: HomeAssistant, mock_fetch, caplog: pytest.LogCaptureFixture
) -> None:
    """HA reports deprecated API use to the logger, not via warnings.

    `frame.report_usage` never calls `warnings.warn`, so pytest.ini's
    `error::DeprecationWarning` cannot see it. The `no_deprecated_ha_api`
    fixture in conftest.py checks this after every test; this one names the
    intent over a full entry setup.
    """
    caplog.set_level(logging.WARNING)
    entry = _make_entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()

    assert "Detected that custom integration" not in caplog.text


@pytest.mark.parametrize(
    ("data", "message"),
    [
        ({CONF_RBLS: []}, "no valid RBL stop IDs"),
        ({CONF_RBLS: ["x", None]}, "no valid RBL stop IDs"),
        ({CONF_DIVA: "not-a-number"}, "no valid DIVA stop number"),
    ],
    ids=["no-rbls", "bad-rbls", "bad-diva"],
)
async def test_a_stop_entry_without_its_ids_is_a_setup_error(
    hass: HomeAssistant,
    caplog: pytest.LogCaptureFixture,
    data: dict,
    message: str,
) -> None:
    """A hand-edited entry fails setup for good, with a message that says why.

    No retry (nothing upstream will repair it), no request, and no batch
    group left polling for an entry that never loaded.
    """
    entry = _make_entry(data)
    entry.add_to_hass(hass)
    with patch(
        "custom_components.wiener_linien_austria.batch.fetch_monitor",
        new_callable=AsyncMock,
    ) as fetch:
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.SETUP_ERROR
    assert message in caplog.text
    fetch.assert_not_awaited()
    assert not hass.data.get(DOMAIN, {}).get(BATCH_REGISTRY_KEY)
