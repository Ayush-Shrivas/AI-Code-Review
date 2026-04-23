from app.ai.providers.openai_provider import get_ai_response

async def generate_ai_review(code: str):
    prompt = f"""
    You are a senior software engineer.
    Review the following code and give:
    - Bugs
    - Improvements
    - Security issues

    Code:
    {code}
    """
    return await get_ai_response(prompt)