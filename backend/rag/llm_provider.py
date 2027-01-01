"""Configurable LangChain LLM provider supporting DeepSeek, OpenAI-compatible APIs, Ollama, and Extractive fallback."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Iterator, Optional

import requests
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import HumanMessage, SystemMessage
from langchain_ollama import ChatOllama
from langchain_openai import ChatOpenAI

from backend.config import settings
from backend.logging_config import logger


@dataclass
class LLMStatus:
    active_provider: str  # deepseek | openai | ollama | extractive
    model_name: str
    configured_mode: str
    is_generative_llm: bool
    message: str


class LLMProviderManager:
    """Resolves and invokes the configured LangChain chat model or falls back cleanly to Extractive Mode."""

    @staticmethod
    def _is_ollama_available() -> bool:
        try:
            resp = requests.get(f"{settings.ollama_base_url.rstrip('/')}/api/tags", timeout=1.5)
            return resp.status_code == 200
        except Exception:
            return False

    def resolve_status(self, provider_override: Optional[str] = None) -> LLMStatus:
        mode = (provider_override or settings.llm_provider or "auto").lower().strip()

        if mode == "extractive":
            return LLMStatus(
                active_provider="extractive",
                model_name="Extractive Evidence Synthesizer",
                configured_mode=mode,
                is_generative_llm=False,
                message="Running in Extractive Evidence Mode (no external LLM required). Configure DEEPSEEK_API_KEY, OPENAI_API_KEY, or local Ollama in .env for generative synthesis.",
            )

        if mode in ("deepseek", "auto") and settings.deepseek_api_key:
            return LLMStatus(
                active_provider="deepseek",
                model_name=settings.deepseek_model,
                configured_mode=mode,
                is_generative_llm=True,
                message=f"Connected to DeepSeek ({settings.deepseek_model})",
            )

        if mode in ("openai", "auto") and settings.openai_api_key:
            return LLMStatus(
                active_provider="openai",
                model_name=settings.openai_model,
                configured_mode=mode,
                is_generative_llm=True,
                message=f"Connected to OpenAI-compatible API ({settings.openai_model})",
            )

        if mode in ("ollama", "auto") and self._is_ollama_available():
            return LLMStatus(
                active_provider="ollama",
                model_name=settings.ollama_model,
                configured_mode=mode,
                is_generative_llm=True,
                message=f"Connected to local Ollama ({settings.ollama_model})",
            )

        reason = (
            f"Requested provider '{mode}' is not configured or unreachable; "
            if mode != "auto"
            else "No API key (DEEPSEEK_API_KEY / OPENAI_API_KEY) or running Ollama server detected; "
        )
        return LLMStatus(
            active_provider="extractive",
            model_name="Extractive Evidence Synthesizer",
            configured_mode=mode,
            is_generative_llm=False,
            message=f"{reason}using grounded Extractive Evidence Mode.",
        )

    def get_chat_model(self, provider_override: Optional[str] = None) -> tuple[Optional[BaseChatModel], LLMStatus]:
        status = self.resolve_status(provider_override)
        if not status.is_generative_llm:
            return None, status

        if status.active_provider == "deepseek":
            model = ChatOpenAI(
                api_key=settings.deepseek_api_key,
                base_url=settings.deepseek_base_url,
                model=settings.deepseek_model,
                temperature=settings.llm_temperature,
                max_tokens=settings.llm_max_tokens,
            )
            return model, status

        if status.active_provider == "openai":
            model = ChatOpenAI(
                api_key=settings.openai_api_key,
                base_url=settings.openai_base_url,
                model=settings.openai_model,
                temperature=settings.llm_temperature,
                max_tokens=settings.llm_max_tokens,
            )
            return model, status

        if status.active_provider == "ollama":
            model = ChatOllama(
                base_url=settings.ollama_base_url,
                model=settings.ollama_model,
                temperature=settings.llm_temperature,
                num_predict=settings.llm_max_tokens,
            )
            return model, status

        return None, status

    def generate(self, system_prompt: str, user_prompt: str, provider_override: Optional[str] = None) -> tuple[Optional[str], LLMStatus]:
        model, status = self.get_chat_model(provider_override)
        if model is None:
            return None, status
        try:
            response = model.invoke(
                [
                    SystemMessage(content=system_prompt),
                    HumanMessage(content=user_prompt),
                ]
            )
            content = response.content if isinstance(response.content, str) else str(response.content)
            return content, status
        except Exception as exc:
            logger.error("LLM invocation failed (%s): %s", status.active_provider, exc)
            fallback_status = LLMStatus(
                active_provider="extractive",
                model_name="Extractive Evidence Synthesizer",
                configured_mode=status.configured_mode,
                is_generative_llm=False,
                message=f"LLM provider '{status.active_provider}' failed ({exc}); fell back to Extractive Evidence Mode.",
            )
            return None, fallback_status

    def stream(self, system_prompt: str, user_prompt: str, provider_override: Optional[str] = None) -> tuple[Optional[Iterator[str]], LLMStatus]:
        model, status = self.get_chat_model(provider_override)
        if model is None:
            return None, status

        def _token_gen() -> Iterator[str]:
            for chunk in model.stream(
                [
                    SystemMessage(content=system_prompt),
                    HumanMessage(content=user_prompt),
                ]
            ):
                text = chunk.content if isinstance(chunk.content, str) else ""
                if text:
                    yield text

        return _token_gen(), status
