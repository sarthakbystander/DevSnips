"""Decision-model primitives shared by plugins, the client and MCP tools."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

QUESTION_TYPES = ("choice", "noul", "score")


@dataclass(frozen=True)
class DecisionQuestion:
    """One structured question sent to a System One compatible endpoint.

    - ``choice``: pick one label from ``choices``
    - ``noul``:   boolean yes / no
    - ``score``:  graded judgement in [0, 1]
    """

    name: str
    type: str
    prompt: str
    choices: tuple[str, ...] = ()

    def to_payload(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "name": self.name,
            "type": self.type,
            "question": self.prompt,
        }
        if self.type == "choice":
            payload["choices"] = list(self.choices)
        elif self.type == "score":
            payload["range"] = [0, 1]
        return payload

    def to_public(self) -> dict[str, Any]:
        data = self.to_payload()
        data["prompt"] = data.pop("question")
        return data
