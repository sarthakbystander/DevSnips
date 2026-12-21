"""Decision-model layer for devsnips-mcp.

Public surface:

- ``DecisionQuestion`` / ``QUESTION_TYPES`` — structured question primitives
- ``SystemOneClient`` — free local (Ollama) or cloud System One compatible client
- ``PluginRegistry`` / ``run_plugin`` — decision plugins with heuristic fallback
"""
from .client import SystemOneClient, extract_answers
from .plugins import (
    BUILTIN_PLUGINS,
    ENTRY_POINT_GROUP,
    ComponentChoicePlugin,
    PluginRegistry,
    ShipGatePlugin,
    SkillRouterPlugin,
    UiDirectionPlugin,
    run_plugin,
)
from .types import QUESTION_TYPES, DecisionQuestion

__all__ = [
    "BUILTIN_PLUGINS",
    "ENTRY_POINT_GROUP",
    "QUESTION_TYPES",
    "ComponentChoicePlugin",
    "DecisionQuestion",
    "PluginRegistry",
    "ShipGatePlugin",
    "SkillRouterPlugin",
    "SystemOneClient",
    "UiDirectionPlugin",
    "extract_answers",
    "run_plugin",
]
