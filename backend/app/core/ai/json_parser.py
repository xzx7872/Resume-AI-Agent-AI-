"""Robust JSON extraction from AI responses."""

import json
import re


def extract_json(text: str) -> dict:
    """
    Extract JSON from AI response text, handling common wrapping issues:
    - ```json ... ``` code blocks
    - ``` ... ``` code blocks
    - plain JSON with surrounding text
    """
    # Strip markdown code blocks
    code_block = re.search(r'```(?:json)?\s*\n?(.*?)\n?```', text, re.DOTALL)
    if code_block:
        text = code_block.group(1)

    # Try to find JSON object boundaries
    first_brace = text.find('{')
    last_brace = text.rfind('}')
    if first_brace != -1 and last_brace > first_brace:
        text = text[first_brace:last_brace + 1]

    return json.loads(text)
