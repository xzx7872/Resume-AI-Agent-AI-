"""Model Router — selects the best model based on task complexity."""

from dataclasses import dataclass
from enum import Enum

from app.config import get_settings
from app.core.ai.providers.base import BaseProvider
from app.core.ai.providers.claude import ClaudeProvider
from app.core.ai.providers.openai import OpenAIProvider


class TaskTier(str, Enum):
    """Task complexity tiers for model routing."""
    FAST = "fast"        # Simple grammar fixes, quick suggestions
    BALANCED = "balanced"  # Content optimization, standard analysis
    PREMIUM = "premium"    # ATS deep analysis, full job matching


@dataclass
class RouteResult:
    provider: BaseProvider
    model: str


class ModelRouter:
    """Routes AI requests to the appropriate provider and model."""

    # Tier → default model mapping (overridable via settings)
    TIER_MODELS = {
        TaskTier.FAST: "claude-haiku-4-5",
        TaskTier.BALANCED: "claude-sonnet-5",
        TaskTier.PREMIUM: "claude-opus-4-8",
    }

    def __init__(self):
        self._providers: list[BaseProvider] = []
        self._init_providers()

    def _init_providers(self):
        settings = get_settings()
        if settings.anthropic_api_key:
            self._providers.append(ClaudeProvider())
        if settings.openai_api_key:
            self._providers.append(OpenAIProvider())

    def _find_provider(self, model: str) -> BaseProvider | None:
        for p in self._providers:
            if p.supports(model):
                return p
        return None

    def route(self, tier: TaskTier, preferred_model: str | None = None) -> RouteResult | None:
        """Select provider+model for the given tier. Returns None if no provider available."""
        model = preferred_model or self.TIER_MODELS.get(tier, "claude-sonnet-5")
        provider = self._find_provider(model)
        if not provider and self._providers:
            # Fallback to first available provider with its default model
            provider = self._providers[0]
            model = "claude-sonnet-5" if provider.supports("claude-sonnet-5") else "gpt-4o"
        if not provider:
            return None
        return RouteResult(provider=provider, model=model)

    @property
    def available_models(self) -> list[str]:
        """List all available model IDs across all providers."""
        models = []
        for p in self._providers:
            if isinstance(p, ClaudeProvider):
                models.extend(sorted(p.CLAUDE_MODELS))
            if isinstance(p, OpenAIProvider):
                models.extend(sorted(p.OPENAI_MODELS))
        return models

    @property
    def has_providers(self) -> bool:
        return len(self._providers) > 0
