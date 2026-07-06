"""Anthropic Claude provider implementation."""

from typing import AsyncIterator
from anthropic import AsyncAnthropic
from anthropic.types import TextBlock

from app.config import get_settings
from app.core.ai.providers.base import BaseProvider, AIResponse


class ClaudeProvider(BaseProvider):
    CLAUDE_MODELS = {
        "claude-sonnet-5", "claude-opus-4-8", "claude-haiku-4-5",
        "claude-fable-5",
    }

    def __init__(self):
        settings = get_settings()
        self.client = AsyncAnthropic(api_key=settings.anthropic_api_key)

    def supports(self, model_id: str) -> bool:
        return model_id.startswith("claude") or model_id in self.CLAUDE_MODELS

    def _extract_text(self, content: list) -> str:
        """Extract text from response content, skipping ThinkingBlock objects."""
        parts = []
        for block in content:
            if isinstance(block, TextBlock):
                parts.append(block.text)
        return "\n".join(parts)

    async def chat(
        self,
        model: str,
        system_prompt: str,
        messages: list[dict],
        temperature: float = 0.7,
        max_tokens: int = 4096,
    ) -> AIResponse:
        response = await self.client.messages.create(
            model=model,
            system=system_prompt,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return AIResponse(
            content=self._extract_text(response.content),
            model=response.model,
            tokens_input=response.usage.input_tokens,
            tokens_output=response.usage.output_tokens,
        )

    async def chat_stream(
        self,
        model: str,
        system_prompt: str,
        messages: list[dict],
        temperature: float = 0.7,
        max_tokens: int = 4096,
    ) -> AsyncIterator[str]:
        async with self.client.messages.stream(
            model=model,
            system=system_prompt,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        ) as stream:
            async for text in stream.text_stream:
                yield text
