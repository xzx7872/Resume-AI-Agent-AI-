"""AI Agent orchestrator — main entry point for AI operations."""

import json
from typing import AsyncIterator

from app.config import get_settings
from app.core.ai.providers.base import AIResponse
from app.core.ai.router import ModelRouter, TaskTier
from app.core.ai.prompts.content_optimizer import CONTENT_OPTIMIZER_PROMPT
from app.core.ai.prompts.ats_analyzer import ATS_ANALYZER_PROMPT
from app.core.ai.prompts.job_matcher import JOB_MATCHER_PROMPT


class AgentOrchestrator:
    """Orchestrates AI operations, routing requests to the right agent + model."""

    def __init__(self):
        self.router = ModelRouter()

    # ── Content Optimization ──

    async def optimize_section(
        self,
        section_content: str,
        section_type: str,
        model: str | None = None,
    ) -> AIResponse:
        """Optimize a single resume section's content."""
        route = self.router.route(TaskTier.BALANCED, model)
        if not route:
            raise RuntimeError("No AI provider configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY.")

        system_prompt = CONTENT_OPTIMIZER_PROMPT.format(section_type=section_type)
        messages = [
            {"role": "user", "content": f"请优化以下简历中的{section_type}内容，使其更专业、量化、有影响力：\n\n{section_content}"}
        ]
        return await route.provider.chat(
            model=route.model,
            system_prompt=system_prompt,
            messages=messages,
            temperature=0.7,
            max_tokens=2048,
        )

    async def optimize_section_stream(
        self,
        section_content: str,
        section_type: str,
        model: str | None = None,
    ) -> AsyncIterator[str]:
        """Streaming version of content optimization."""
        route = self.router.route(TaskTier.BALANCED, model)
        if not route:
            yield "Error: No AI provider configured."
            return

        system_prompt = CONTENT_OPTIMIZER_PROMPT.format(section_type=section_type)
        messages = [
            {"role": "user", "content": f"请优化以下简历中的{section_type}内容，使其更专业、量化、有影响力：\n\n{section_content}"}
        ]
        async for token in route.provider.chat_stream(
            model=route.model,
            system_prompt=system_prompt,
            messages=messages,
            temperature=0.7,
            max_tokens=2048,
        ):
            yield token

    # ── ATS Analysis ──

    async def analyze_ats(
        self,
        resume_text: str,
        model: str | None = None,
    ) -> AIResponse:
        """Run ATS analysis on the full resume text."""
        route = self.router.route(TaskTier.PREMIUM, model)
        if not route:
            raise RuntimeError("No AI provider configured.")

        messages = [
            {"role": "user", "content": f"请对以下简历进行ATS评分分析：\n\n{resume_text}"}
        ]
        return await route.provider.chat(
            model=route.model,
            system_prompt=ATS_ANALYZER_PROMPT,
            messages=messages,
            temperature=0.3,
            max_tokens=4096,
        )

    async def analyze_ats_stream(
        self,
        resume_text: str,
        model: str | None = None,
    ) -> AsyncIterator[str]:
        """Streaming ATS analysis."""
        route = self.router.route(TaskTier.PREMIUM, model)
        if not route:
            yield "Error: No AI provider configured."
            return

        messages = [
            {"role": "user", "content": f"请对以下简历进行ATS评分分析：\n\n{resume_text}"}
        ]
        async for token in route.provider.chat_stream(
            model=route.model,
            system_prompt=ATS_ANALYZER_PROMPT,
            messages=messages,
            temperature=0.3,
            max_tokens=4096,
        ):
            yield token

    # ── Job Match ──

    async def match_job(
        self,
        resume_text: str,
        job_description: str,
        model: str | None = None,
    ) -> AIResponse:
        """Match resume against a job description."""
        route = self.router.route(TaskTier.PREMIUM, model)
        if not route:
            raise RuntimeError("No AI provider configured.")

        messages = [
            {
                "role": "user",
                "content": (
                    f"请分析以下简历与目标岗位的匹配度。\n\n"
                    f"=== 简历 ===\n{resume_text}\n\n"
                    f"=== 职位描述 ===\n{job_description}"
                ),
            }
        ]
        return await route.provider.chat(
            model=route.model,
            system_prompt=JOB_MATCHER_PROMPT,
            messages=messages,
            temperature=0.3,
            max_tokens=4096,
        )

    async def match_job_stream(
        self,
        resume_text: str,
        job_description: str,
        model: str | None = None,
    ) -> AsyncIterator[str]:
        """Streaming job match analysis."""
        route = self.router.route(TaskTier.PREMIUM, model)
        if not route:
            yield "Error: No AI provider configured."
            return

        messages = [
            {
                "role": "user",
                "content": (
                    f"请分析以下简历与目标岗位的匹配度。\n\n"
                    f"=== 简历 ===\n{resume_text}\n\n"
                    f"=== 职位描述 ===\n{job_description}"
                ),
            }
        ]
        async for token in route.provider.chat_stream(
            model=route.model,
            system_prompt=JOB_MATCHER_PROMPT,
            messages=messages,
            temperature=0.3,
            max_tokens=4096,
        ):
            yield token

    # ── Chat ──

    async def chat_stream(
        self,
        resume_context: str,
        messages: list[dict],
        model: str | None = None,
    ) -> AsyncIterator[str]:
        """General AI chat with resume context."""
        route = self.router.route(TaskTier.BALANCED, model)
        if not route:
            yield "Error: No AI provider configured."
            return

        system_prompt = (
            "你是一位专业的简历顾问和职业发展导师。你的任务是帮助用户优化简历、"
            "提升求职竞争力。请根据用户的简历内容提供具体、可操作的建议。\n\n"
            f"=== 用户当前简历 ===\n{resume_context}"
        )
        async for token in route.provider.chat_stream(
            model=route.model,
            system_prompt=system_prompt,
            messages=messages,
            temperature=0.7,
            max_tokens=4096,
        ):
            yield token

    @property
    def available_models(self) -> list[str]:
        return self.router.available_models

    @property
    def is_ready(self) -> bool:
        return self.router.has_providers


# Singleton
_agent: AgentOrchestrator | None = None


def get_agent() -> AgentOrchestrator:
    global _agent
    if _agent is None:
        _agent = AgentOrchestrator()
    return _agent
