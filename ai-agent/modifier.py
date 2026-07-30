from llm import LLM


class Modifier:
    def __init__(self):
        self.llm = LLM()

    def modify(self, user_request, file_path, file_content):
        prompt = f"""
You are an experienced software engineer.

The user requested:

{user_request}

You are modifying this file:

{file_path}

Current file contents:

{file_content}

Update this file to satisfy the user's request.

Rules:
- Preserve existing functionality.
- Write clean production-quality code.
- Return ONLY the complete updated file.
- Do NOT use markdown.
- Do NOT explain anything.
"""

        response = self.llm.generate(prompt)

        # Strip markdown code blocks if the model includes them
        cleaned = response.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines and lines[-1].startswith("```"):
                lines = lines[:-1]
            cleaned = "\n".join(lines).strip()

        return cleaned