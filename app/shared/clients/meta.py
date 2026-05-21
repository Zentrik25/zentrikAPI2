from __future__ import annotations

from typing import Any
from urllib.parse import urlencode

import httpx

from app.shared.kernel.config import settings
from app.shared.kernel.exceptions import AppException

META_GRAPH_API_BASE = "https://graph.facebook.com/v22.0"
META_OAUTH_BASE = "https://www.facebook.com/v22.0/dialog/oauth"
DEFAULT_TIMEOUT = 30.0


class MetaAPIError(AppException):
    def __init__(self, message: str, *, error_code: str = "meta_api_error", status_code: int = 502) -> None:
        super().__init__(message, status_code=status_code, error_code=error_code)


async def _request(
    method: str,
    path: str,
    *,
    access_token: str | None = None,
    params: dict[str, Any] | None = None,
    json_body: dict[str, Any] | None = None,
    timeout: float = DEFAULT_TIMEOUT,
) -> dict[str, Any]:
    url = f"{META_GRAPH_API_BASE}{path}"
    if params is None:
        params = {}
    if access_token:
        params["access_token"] = access_token

    async with httpx.AsyncClient(timeout=httpx.Timeout(timeout)) as client:
        resp = await client.request(method, url, params=params, json=json_body)
    data = resp.json()

    if resp.status_code >= 400:
        error_info = data.get("error", {})
        raise MetaAPIError(
            message=error_info.get("message", f"Meta API returned {resp.status_code}"),
            error_code=error_info.get("code", "meta_api_error"),
            status_code=502,
        )
    return data


async def exchange_code(*, code: str, redirect_uri: str) -> dict[str, Any]:
    """Exchange an OAuth authorization code for an access token.

    Returns: {"access_token": str, "expires_in": int}
    """
    if not settings.meta_app_id or not settings.meta_app_secret:
        raise MetaAPIError(
            "Meta App ID or App Secret not configured",
            error_code="meta_not_configured",
        )
    return await _request(
        "GET",
        "/oauth/access_token",
        params={
            "client_id": settings.meta_app_id,
            "client_secret": settings.meta_app_secret,
            "code": code,
            "redirect_uri": redirect_uri,
        },
    )


async def get_waba_info(*, access_token: str, waba_id: str) -> dict[str, Any]:
    """Retrieve WhatsApp Business Account metadata including business_id."""
    return await _request(
        "GET",
        f"/{waba_id}",
        access_token=access_token,
        params={"fields": "id,name,owner_business_id"},
    )


async def get_available_wabas(*, access_token: str) -> list[dict[str, Any]]:
    """Discover WhatsApp Business Accounts the user token has access to.

    Returns a list of dicts with keys: id, name, owner_business_id.
    """
    if not settings.meta_app_id:
        raise MetaAPIError(
            "META_APP_ID not configured",
            error_code="meta_not_configured",
        )
    data = await _request(
        "GET",
        f"/{settings.meta_app_id}/owned_whatsapp_business_accounts",
        access_token=access_token,
        params={"fields": "id,name,owner_business_id"},
    )
    return data.get("data", [])


async def get_phone_numbers(
    *, access_token: str, waba_id: str
) -> list[dict[str, Any]]:
    """List phone numbers registered to a WABA (already set up via embedded signup).

    Returns a list of dicts with keys: id, display_phone_number, verified_name.
    """
    data = await _request(
        "GET",
        f"/{waba_id}/phone_numbers",
        access_token=access_token,
        params={"fields": "id,display_phone_number,verified_name"},
    )
    return data.get("data", [])


async def subscribe_webhook(*, access_token: str, waba_id: str) -> dict[str, Any]:
    """Subscribe the app to WhatsApp webhooks for a WABA."""
    return await _request(
        "POST",
        f"/{waba_id}/subscribed_apps",
        access_token=access_token,
    )


async def get_phone_number_info(
    *, access_token: str, phone_number_id: str
) -> dict[str, Any]:
    """Validate credentials by fetching phone number metadata.

    Raises MetaAPIError if the token is invalid or the phone_number_id doesn't exist.
    """
    return await _request(
        "GET",
        f"/{phone_number_id}",
        access_token=access_token,
        params={"fields": "id,display_phone_number,verified_name,status"},
    )


async def get_business_profile(
    *, access_token: str, phone_number_id: str
) -> dict[str, Any]:
    """Fetch the WhatsApp Business profile for a phone number.

    Returns a dict with keys: about, address, description, email,
    profile_picture_url, websites, vertical.
    """
    data = await _request(
        "GET",
        f"/{phone_number_id}/whatsapp_business_profile",
        access_token=access_token,
        params={"fields": "about,address,description,email,profile_picture_url,websites,vertical"},
    )
    profiles = data.get("data", [])
    return profiles[0] if profiles else {}


async def update_business_profile(
    *,
    access_token: str,
    phone_number_id: str,
    about: str | None = None,
    address: str | None = None,
    description: str | None = None,
    email: str | None = None,
    websites: list[str] | None = None,
    vertical: str | None = None,
    profile_picture_handle: str | None = None,
) -> dict[str, Any]:
    """Update the WhatsApp Business profile for a phone number."""
    body: dict[str, Any] = {"messaging_product": "whatsapp"}
    if about is not None:
        body["about"] = about
    if address is not None:
        body["address"] = address
    if description is not None:
        body["description"] = description
    if email is not None:
        body["email"] = email
    if websites is not None:
        body["websites"] = websites
    if vertical is not None:
        body["vertical"] = vertical
    if profile_picture_handle is not None:
        body["profile_picture_handle"] = profile_picture_handle
    return await _request(
        "POST",
        f"/{phone_number_id}/whatsapp_business_profile",
        access_token=access_token,
        json_body=body,
    )


async def upload_profile_picture(
    *,
    access_token: str,
    app_id: str,
    file_bytes: bytes,
    mime_type: str,
    file_name: str,
) -> str:
    """Upload a profile picture and return the upload handle.

    Uses Meta's resumable upload API:
    1. Create an upload session.
    2. Upload the bytes.
    3. Return the handle to use in update_business_profile.
    """
    # Step 1 — create upload session
    session_data = await _request(
        "POST",
        f"/{app_id}/uploads",
        access_token=access_token,
        params={
            "file_length": len(file_bytes),
            "file_type": mime_type,
            "file_name": file_name,
        },
    )
    upload_session_id = session_data.get("id", "")
    if not upload_session_id:
        raise MetaAPIError("Failed to create upload session", error_code="upload_session_failed")

    # Step 2 — upload bytes
    url = f"{META_GRAPH_API_BASE}/{upload_session_id}"
    headers = {
        "Authorization": f"OAuth {access_token}",
        "file_offset": "0",
        "Content-Type": mime_type,
    }
    async with httpx.AsyncClient(timeout=httpx.Timeout(60.0)) as client:
        resp = await client.post(url, headers=headers, content=file_bytes)
    upload_data = resp.json()
    if resp.status_code >= 400:
        error_info = upload_data.get("error", {})
        raise MetaAPIError(
            message=error_info.get("message", f"Upload failed with status {resp.status_code}"),
            error_code="upload_failed",
        )
    handle = upload_data.get("h", "")
    if not handle:
        raise MetaAPIError("Upload did not return a handle", error_code="upload_no_handle")
    return handle


async def revoke_access_token(*, access_token: str) -> dict[str, Any]:
    """Revoke this app's permissions for a Meta access token."""
    return await _request(
        "DELETE",
        "/me/permissions",
        access_token=access_token,
    )


def build_oauth_url(*, state_token: str, redirect_uri: str) -> str:
    """Build the Meta OAuth authorization URL for embedded signup.

    Requires META_APP_ID and WHATSAPP_CONFIG_ID in settings.
    """
    if not settings.meta_app_id:
        raise MetaAPIError(
            "META_APP_ID not configured",
            error_code="meta_not_configured",
        )
    params = {
        "client_id": settings.meta_app_id,
        "redirect_uri": redirect_uri,
        "state": state_token,
        "response_type": "code",
        "scope": "whatsapp_business_management,whatsapp_business_messaging",
    }
    if settings.whatsapp_config_id:
        params["config_id"] = settings.whatsapp_config_id
    return f"{META_OAUTH_BASE}?{urlencode(params)}"
