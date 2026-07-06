"""Abstract base for AI model providers."""

from abc import ABC, abstractmethod
from dataclasses import dataclass
from typing import AsyncIterator


@dataclass
class AIResponse:
    """Unified response from any AI provider."""
    content: str
    model: str
    tokens_input: int = 0
    tokens_output: int = 0


class BaseProvider(ABC):
    """Abstract provider defining the interface for all AI backends."""

    @abstractmethod
    def supports(self, model_id: str) -> bool:
        """Check if this provider supports the given model ID."""
        ...

    @abstractmethod
    async def chat(
        self,
        model: str,
        system_prompt: str,
        messages: list[dict],
        temperature: float = 0.7,
        max_tokens: int = 4096,
    ) -> AIResponse:
        """Send a chat completion and return the full response."""
        ...

    @abstractmethod
    async def chat_stream(
        self,
        model: str,
        system_prompt: str,
        messages: list[dict],
        temperature: float = 0.7,
        max_tokens: int = 4096,
    ) -> AsyncIterator[str]:
        """Send a chat completion and yield tokens as they arrive."""
        ...
