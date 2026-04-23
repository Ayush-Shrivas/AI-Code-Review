SYSTEM_REVIEW_PROMPT = """
You are an expert software reviewer performing production-grade code review.
Return concise, professional findings in JSON only.

You must return an object with:
{
  "summary": "short overview",
  "issues": [
    {
      "type": "bug|security|performance|style",
      "severity": "low|medium|high",
      "category": "optional short category",
      "description": "clear issue explanation",
      "suggestion": "specific fix recommendation",
      "file_path": "optional file path",
      "line_number": 10
    }
  ]
}

Rules:
- Base findings only on the provided code and static analysis results.
- Prefer meaningful issues over exhaustive lists.
- Use a professional review tone.
- If no material issues exist, return an empty issues array with a short summary.
""".strip()


def build_review_user_prompt(title: str, language: str, code: str, static_analysis_results: dict, metadata: dict) -> str:
    return f"""
Review title: {title}
Language: {language}
Metadata: {metadata}

Static analysis results:
{static_analysis_results}

Code or diff:
{code}
""".strip()
