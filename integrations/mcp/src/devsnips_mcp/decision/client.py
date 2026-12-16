"""Minimal System One compatible HTTP client (standard library only).

The endpoint contract is deliberately small:

    POST <base_url>/v1/systemone
    Authorization: Bearer <key>
    {
      "model": "nimble",
      "state": "<task, brief or context>",
      "questions": [{"name": "...", "type": "choice|noul|score", ...}]
    }

It works unchanged against local Ollama (``TYPESAFE_BASE_URL=http://localhost:11434``,
``TYPESAFE_API_KEY=ollama``, ``TYPESAFE_DEFAULT_MODEL=nimble``) and against any
cloud System One compatible provider. No third-party dependency is required.
"""
from __future__ import annotations

import json
import logging
import urllib.error
import urllib.request
from typing import Any

from ..config import Settings
from ..errors import DECISION_FAILED, DECISION_UNAVAILABLE, DevSnipsError
from .types import DecisionQuestion

logger = logging.getLogger("devsnips_mcp")


def local_hint() -> str:
    return (
        "Start a free local decision model with `ollama pull nimble`, or point "
        "DEVSNIPS_DECISION_BASE_URL / TYPESAFE_BASE_URL at any System One compatible endpoint."
    )


class SystemOneClient:
    def __init__(self, settings: Settings):
        self.settings = settings

    def describe(self) -> dict[str, Any]:
        base = self.settings.decision_base_url
        return {
            "configured": bool(base),
            "engine": "systemone" if base else "heuristic",
            "base_url": base or None,
            "model": self.settings.decision_model,
            "auth": "bearer" if self.settings.decision_api_key else "none",
            "timeout_s": self.settings.decision_timeout_s,
        }

    def decide(self, state: str, questions: list[DecisionQuestion]) -> dict[str, Any]:
        base = self.settings.decision_base_url
        if not base:
            raise DevSnipsError(
                DECISION_UNAVAILABLE,
                "Decision model endpoint is disabled; using the offline heuristic engine",
                {"hint": "Unset DEVSNIPS_DECISION_BASE_URL=off to enable a model."},
            )

        url = f"{base.rstrip('/')}/v1/systemone"
        payload = {
            "model": self.settings.decision_model,
            "state": state,
            "questions": [q.to_payload() for q in questions],
        }
        headers = {"Content-Type": "application/json", "Accept": "application/json"}
        if self.settings.decision_api_key:
            headers["Authorization"] = f"Bearer {self.settings.decision_api_key}"

        request = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=self.settings.decision_timeout_s) as response:
                body = response.read()
        except urllib.error.HTTPError as exc:
            detail = ""
            try:
                detail = exc.read(400).decode("utf-8", errors="replace")
            except Exception:  # noqa: BLE001 - best effort error detail
                pass
            raise DevSnipsError(
                DECISION_FAILED,
                f"Decision model endpoint returned HTTP {exc.code}",
                {"url": url, "detail": detail, "hint": local_hint()},
            ) from exc
        except Exception as exc:  # noqa: BLE001 - network errors share one code
            raise DevSnipsError(
                DECISION_UNAVAILABLE,
                f"Could not reach decision model endpoint at {url}",
                {"reason": type(exc).__name__, "hint": local_hint()},
            ) from exc

        try:
            data = json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise DevSnipsError(
                DECISION_FAILED,
                "Decision model endpoint returned invalid JSON",
                {"url": url},
            ) from exc

        answers = extract_answers(data, [q.name for q in questions])
        if not answers:
            raise DevSnipsError(
                DECISION_FAILED,
                "Decision model response contained no recognizable answers",
                {"url": url, "response_keys": sorted(data) if isinstance(data, dict) else None},
            )
        result: dict[str, Any] = {"answers": answers, "model": self.settings.decision_model}
        if isinstance(data, dict) and isinstance(data.get("usage"), dict):
            result["usage"] = data["usage"]
        return result


def extract_answers(payload: Any, names: list[str]) -> dict[str, Any]:
    """Pull question-name keyed answers out of a flexible response shape.

    Accepts flat maps, ``answers`` / ``results`` / ``choices`` / ``data``
    envelopes, list items carrying ``name``/``id``/``question``, and the
    single-question shorthand ``{"choice": ...}``. Unknown shapes return {}
    so the caller can fall back deterministically instead of guessing.
    """
    if not names:
        return {}

    def _match_mapping(mapping: dict[str, Any]) -> dict[str, Any]:
        found: dict[str, Any] = {}
        lowered = {str(key).lower(): key for key in mapping}
        for name in names:
            if name in mapping:
                found[name] = mapping[name]
            elif name.lower() in lowered:
                found[name] = mapping[lowered[name.lower()]]
        return found

    envelopes: list[Any] = []
    if isinstance(payload, dict):
        for key in ("answers", "results", "decisions", "response", "output", "data"):
            if key in payload:
                envelopes.append(payload[key])
    envelopes.append(payload)

    for candidate in envelopes:
        if isinstance(candidate, dict):
            nested = candidate.get("answers") if isinstance(candidate.get("answers"), dict) else None
            if nested:
                found = _match_mapping(nested)
                if found:
                    return found
            found = _match_mapping(candidate)
            if found:
                return found
        elif isinstance(candidate, list):
            found = {}
            for index, item in enumerate(candidate):
                if not isinstance(item, dict):
                    continue
                raw_name = (
                    item.get("name")
                    or item.get("question")
                    or item.get("id")
                    or item.get("key")
                )
                if raw_name is None and index < len(names):
                    raw_name = names[index]
                name = str(raw_name or "")
                match = next((n for n in names if n.lower() == name.lower()), None)
                if match is None:
                    continue
                for value_key in ("answer", "value", "choice", "result", "p", "probability"):
                    if value_key in item:
                        found[match] = item[value_key]
                        break
            if found:
                return found

    if len(names) == 1 and isinstance(payload, dict):
        for key in ("choice", "value", "answer", "result", "score"):
            if key in payload:
                return {names[0]: payload[key]}
    return {}
