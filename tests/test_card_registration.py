"""Tests for the JSModuleRegistration helper.

Covers:
- storage-vs-yaml duck-typing across `mode` (HA ≤ 2026.1) and `resource_mode`
  (HA ≥ 2026.2)
- all cards are upserted in one async_register() pass
- async_unregister removes all
- the stored resource list is read before anything is registered
- the http-unavailable short-circuit (pytest env without `http` component)
"""

from __future__ import annotations

import asyncio
import importlib.util
import sys
from http import HTTPStatus
from types import ModuleType
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from homeassistant.components.lovelace.resources import ResourceStorageCollection
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.setup import async_setup_component
from pytest_homeassistant.typing import ClientSessionGenerator

from custom_components.wiener_linien_austria import card_registration
from custom_components.wiener_linien_austria.card_registration import (
    JSMODULES,
    CardModule,
    JSModuleRegistration,
)
from custom_components.wiener_linien_austria.const import (
    CARD_URL,
    CARD_VERSION,
    DOMAIN,
    FLAP_CARD_URL,
    FLAP_CARD_VERSION,
    FONTS_URL,
    RETRO_CARD_URL,
    RETRO_CARD_VERSION,
    ROUTE_CARD_URL,
    ROUTE_CARD_VERSION,
)


def _stub_static(hass: HomeAssistant) -> AsyncMock:
    """Replace ``hass.http.async_register_static_paths`` with an AsyncMock."""
    static = AsyncMock()
    hass.http = MagicMock(spec_set=("async_register_static_paths",))
    hass.http.async_register_static_paths = static
    return static


def _build_lovelace(
    items: list[dict[str, Any]],
    *,
    mode: str | None = "storage",
    resource_mode: str | None = None,
) -> MagicMock:
    """Build a fake LovelaceData object with the surface the helper reads."""
    resources = MagicMock()
    resources.async_get_info = AsyncMock()
    resources.async_items = MagicMock(return_value=list(items))
    resources.async_create_item = AsyncMock()
    resources.async_update_item = AsyncMock()
    resources.async_delete_item = AsyncMock()
    lovelace = MagicMock()
    if mode is not None:
        lovelace.mode = mode
    else:
        del lovelace.mode
    if resource_mode is not None:
        lovelace.resource_mode = resource_mode
    else:
        del lovelace.resource_mode
    lovelace.resources = resources
    return lovelace


async def test_jsmodules_lists_all_cards() -> None:
    """JSMODULES carries modern, retro, flap and route tuples."""
    urls = {url for url, _v, _f in JSMODULES}
    assert CARD_URL in urls
    assert RETRO_CARD_URL in urls
    assert FLAP_CARD_URL in urls
    assert ROUTE_CARD_URL in urls
    assert len(JSMODULES) == 4


async def test_register_creates_all_resources_when_absent(
    hass: HomeAssistant,
) -> None:
    """Storage-mode + no existing resources → all cards created."""
    static = _stub_static(hass)
    lovelace = _build_lovelace([])
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register_paths()
    await reg.async_register()

    static.assert_awaited_once()
    # Static-paths call carries every URL in one batch: the four card
    # JS files plus the fonts directory (registered conditionally via
    # `fonts_dir.is_dir()`; the committed `www/fonts/` makes that
    # branch fire in CI and in any working tree that hasn't deleted
    # the bundled WL webfonts).
    static_args = static.await_args.args[0]
    static_urls = {cfg.url_path for cfg in static_args}
    assert static_urls == {
        CARD_URL,
        RETRO_CARD_URL,
        FLAP_CARD_URL,
        ROUTE_CARD_URL,
        FONTS_URL,
    }

    # Cache headers are split by whether the URL carries a version.
    # The four card bundles are served under `?v={version}`, so a 31-day
    # `Cache-Control` is invalidated by the next release; the fonts
    # directory has no buster, so a long max-age there would pin a stale
    # subset for a month. Getting this backwards is silent in both
    # directions — a stale font, or every bundle re-fetched on every dashboard boot.
    cache_by_url = {cfg.url_path: cfg.cache_headers for cfg in static_args}
    assert cache_by_url == {
        CARD_URL: True,
        RETRO_CARD_URL: True,
        FLAP_CARD_URL: True,
        ROUTE_CARD_URL: True,
        FONTS_URL: False,
    }

    # Four create_item calls — one per card.
    assert lovelace.resources.async_create_item.await_count == 4
    created_urls = {
        call.args[0]["url"]
        for call in lovelace.resources.async_create_item.await_args_list
    }
    assert created_urls == {
        f"{CARD_URL}?v={CARD_VERSION}",
        f"{RETRO_CARD_URL}?v={RETRO_CARD_VERSION}",
        f"{FLAP_CARD_URL}?v={FLAP_CARD_VERSION}",
        f"{ROUTE_CARD_URL}?v={ROUTE_CARD_VERSION}",
    }


async def test_register_updates_outdated_modern_resource(hass: HomeAssistant) -> None:
    """An existing modern resource with a stale ?v=… is upserted; the rest are created."""
    _stub_static(hass)
    stale = {"id": "abc", "url": f"{CARD_URL}?v=0.0.0", "res_type": "module"}
    lovelace = _build_lovelace([stale])
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    lovelace.resources.async_update_item.assert_awaited_once_with(
        "abc",
        {"res_type": "module", "url": f"{CARD_URL}?v={CARD_VERSION}"},
    )
    # Retro, flap and route had no rows → all created.
    assert lovelace.resources.async_create_item.await_count == 3
    created_urls = {
        call.args[0]["url"]
        for call in lovelace.resources.async_create_item.await_args_list
    }
    assert created_urls == {
        f"{RETRO_CARD_URL}?v={RETRO_CARD_VERSION}",
        f"{FLAP_CARD_URL}?v={FLAP_CARD_VERSION}",
        f"{ROUTE_CARD_URL}?v={ROUTE_CARD_VERSION}",
    }


async def test_register_skips_when_all_already_current(hass: HomeAssistant) -> None:
    """All resources at current version → no writes."""
    _stub_static(hass)
    items = [
        {"id": "a", "url": f"{CARD_URL}?v={CARD_VERSION}", "res_type": "module"},
        {
            "id": "b",
            "url": f"{RETRO_CARD_URL}?v={RETRO_CARD_VERSION}",
            "res_type": "module",
        },
        {
            "id": "c",
            "url": f"{FLAP_CARD_URL}?v={FLAP_CARD_VERSION}",
            "res_type": "module",
        },
        {
            "id": "d",
            "url": f"{ROUTE_CARD_URL}?v={ROUTE_CARD_VERSION}",
            "res_type": "module",
        },
    ]
    lovelace = _build_lovelace(items)
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    lovelace.resources.async_update_item.assert_not_awaited()
    lovelace.resources.async_create_item.assert_not_awaited()


async def test_register_noop_in_yaml_mode(hass: HomeAssistant) -> None:
    """YAML-mode Lovelace must not be mutated — user manages the resources."""
    _stub_static(hass)
    lovelace = _build_lovelace([], mode="yaml")
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    lovelace.resources.async_create_item.assert_not_awaited()
    lovelace.resources.async_update_item.assert_not_awaited()


async def test_register_uses_resource_mode_on_new_ha(hass: HomeAssistant) -> None:
    """HA ≥ 2026.2 reads `resource_mode` instead of `mode`."""
    _stub_static(hass)
    lovelace = _build_lovelace([], mode=None, resource_mode="storage")
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    # All cards still get created when `resource_mode="storage"`.
    assert lovelace.resources.async_create_item.await_count == 4


async def test_register_fails_closed_when_neither_mode_field_set(
    hass: HomeAssistant,
) -> None:
    """If neither `mode` nor `resource_mode` exists, treat as non-storage."""
    _stub_static(hass)
    lovelace = _build_lovelace([], mode=None, resource_mode=None)
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    lovelace.resources.async_create_item.assert_not_awaited()


async def test_register_warns_when_card_missing(
    hass: HomeAssistant, tmp_path: Any, caplog: pytest.LogCaptureFixture
) -> None:
    """A missing card JS path logs a warning instead of raising."""
    _stub_static(hass)
    bad_path = tmp_path / "missing.js"

    with patch(
        "custom_components.wiener_linien_austria.card_registration.Path"
    ) as path_cls:
        path_cls.return_value.parent.__truediv__.return_value.__truediv__.return_value = bad_path
        caplog.clear()
        with caplog.at_level("WARNING"):
            reg = JSModuleRegistration(hass)
            await reg.async_register_paths()

    assert any("Card JS not found" in rec.message for rec in caplog.records), (
        "expected warning when card JS file is missing"
    )


async def test_register_reports_an_install_without_any_card(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    """With every bundle gone the log says so once, as an error.

    The fonts are still there and served: they must not count as a card.
    """
    register = _stub_static(hass)
    gone = tuple(
        module._replace(filename=f"gone-{module.filename}") for module in JSMODULES
    )
    with patch(
        "custom_components.wiener_linien_austria.card_registration.JSMODULES", gone
    ):
        await JSModuleRegistration(hass).async_register_paths()

    errors = [rec for rec in caplog.records if rec.levelname == "ERROR"]
    assert [rec.getMessage().split(" — ")[0] for rec in errors] == [
        "No Lovelace card bundles found in www/"
    ]
    paths = [c.url_path for call in register.await_args_list for c in call.args[0]]
    assert paths == [FONTS_URL]


async def test_register_skips_when_http_unavailable(hass: HomeAssistant) -> None:
    """Pytest env without `http` component must not crash registration."""
    reg = JSModuleRegistration(hass)
    # Directly calling async_register without a stubbed http should
    # short-circuit before async_register_paths runs.
    await reg.async_register()  # no exception = pass


async def test_unregister_removes_all_resources(hass: HomeAssistant) -> None:
    """async_unregister deletes every card resource in storage mode."""
    existing = [
        {"id": "abc", "url": f"{CARD_URL}?v={CARD_VERSION}", "res_type": "module"},
        {
            "id": "xyz",
            "url": f"{RETRO_CARD_URL}?v={RETRO_CARD_VERSION}",
            "res_type": "module",
        },
        {
            "id": "flp",
            "url": f"{FLAP_CARD_URL}?v={FLAP_CARD_VERSION}",
            "res_type": "module",
        },
    ]
    lovelace = _build_lovelace(existing)
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_unregister()

    assert lovelace.resources.async_delete_item.await_count == 3
    deleted_ids = {
        call.args[0] for call in lovelace.resources.async_delete_item.await_args_list
    }
    assert deleted_ids == {"abc", "xyz", "flp"}


async def test_unregister_noop_in_yaml_mode(hass: HomeAssistant) -> None:
    """YAML mode → unregister must not touch the resource collection."""
    existing = [
        {"id": "abc", "url": f"{CARD_URL}?v={CARD_VERSION}"},
        {"id": "xyz", "url": f"{RETRO_CARD_URL}?v={RETRO_CARD_VERSION}"},
        {"id": "flp", "url": f"{FLAP_CARD_URL}?v={FLAP_CARD_VERSION}"},
    ]
    lovelace = _build_lovelace(existing, mode="yaml")
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_unregister()

    lovelace.resources.async_delete_item.assert_not_awaited()


# HA reads the stored resource list when a client first asks for it, so at
# the end of a start it usually isn't loaded. The next two tests run against
# HA's own collection, with the read made slow enough to overlap.


def _stored_lovelace(
    hass: HomeAssistant, hass_storage: dict[str, Any], *urls: str
) -> ResourceStorageCollection:
    """Install HA's own resource collection over a stored, still unread list."""
    hass_storage["lovelace_resources"] = {
        "version": 1,
        "minor_version": 1,
        "key": "lovelace_resources",
        "data": {
            "items": [
                {"id": f"id{index}", "url": url, "type": "module"}
                for index, url in enumerate(urls)
            ]
        },
    }
    resources = ResourceStorageCollection(hass, MagicMock())
    read = resources.store._async_load

    async def _slow_read() -> Any:
        await asyncio.sleep(0.01)
        return await read()

    resources.store._async_load = _slow_read  # type: ignore[method-assign]
    lovelace = MagicMock(spec_set=("resource_mode", "resources"))
    lovelace.resource_mode = "storage"
    lovelace.resources = resources
    hass.data["lovelace"] = lovelace
    return resources


def _sibling_registration(monkeypatch: pytest.MonkeyPatch, url: str) -> ModuleType:
    """Load card_registration.py a second time, as another integration would."""
    name = f"{card_registration.__name__}_sibling"
    spec = importlib.util.spec_from_file_location(name, card_registration.__file__)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    monkeypatch.setitem(sys.modules, name, module)
    spec.loader.exec_module(module)
    monkeypatch.setattr(module, "JSMODULES", (CardModule(url, "1.0.0", "card.js"),))
    return module


async def test_register_loads_the_stored_list(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """The first page opened after an update already gets the new URLs."""
    _stub_static(hass)
    urls = [module.url for module in JSMODULES]
    resources = _stored_lovelace(
        hass, hass_storage, *(f"{url}?v=0.0.0" for url in urls), "/other/card.js?v=1"
    )

    await JSModuleRegistration(hass).async_register()

    assert [item["url"] for item in resources.async_items()] == [
        *(f"{url}?v={CARD_VERSION}" for url in urls),
        "/other/card.js?v=1",
    ]


async def test_register_keeps_a_sibling_update(
    hass: HomeAssistant,
    hass_storage: dict[str, Any],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Two integrations registering at the same moment both keep their URL."""
    _stub_static(hass)
    urls = [module.url for module in JSMODULES]
    sibling_url = "/sibling/card.js"
    resources = _stored_lovelace(
        hass,
        hass_storage,
        *(f"{url}?v=0.0.0" for url in urls),
        f"{sibling_url}?v=0.0.0",
    )
    sibling = _sibling_registration(monkeypatch, sibling_url)

    await asyncio.gather(
        JSModuleRegistration(hass).async_register(),
        sibling.JSModuleRegistration(hass).async_register(),
    )

    assert [item["url"] for item in resources.async_items()] == [
        *(f"{url}?v={CARD_VERSION}" for url in urls),
        f"{sibling_url}?v=1.0.0",
    ]


async def test_upsert_falls_back_to_delete_and_recreate(
    hass: HomeAssistant,
) -> None:
    """`async_update_item` raising must not lose the resource.

    HA core has moved the concrete exception class for this failure
    across versions, which is why the handler catches broadly. What
    matters is that the observable dashboard state is the same either
    way: one resource, at the current version.
    """
    _stub_static(hass)
    lovelace = _build_lovelace(
        [{"id": "res-1", "url": f"{CARD_URL}?v=0.0.1", "res_type": "module"}]
    )
    lovelace.resources.async_update_item.side_effect = HomeAssistantError("nope")
    hass.data["lovelace"] = lovelace

    reg = JSModuleRegistration(hass)
    await reg.async_register()

    lovelace.resources.async_delete_item.assert_awaited_with("res-1")
    recreated = [
        call.args[0]["url"]
        for call in lovelace.resources.async_create_item.await_args_list
    ]
    assert f"{CARD_URL}?v={CARD_VERSION}" in recreated


async def test_the_bundle_is_served_while_ha_is_starting(
    hass: HomeAssistant, hass_client_no_auth: ClientSessionGenerator
) -> None:
    """HA's web server answers before the started event, so the path must too.

    The resource of the last run already sends every dashboard to the bundle,
    and a page asks for it once: a 404 leaves the card out until a reload.
    """
    hass.set_state(CoreState.starting)
    assert await async_setup_component(hass, "http", {})
    assert await async_setup_component(hass, DOMAIN, {})
    client = await hass_client_no_auth()

    response = await client.get(CARD_URL)

    assert response.status == HTTPStatus.OK
