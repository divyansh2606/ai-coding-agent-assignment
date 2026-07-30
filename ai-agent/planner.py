import json

from llm import LLM


class Planner:
    def __init__(self):
        self.llm = LLM()

    def create_plan(self, user_request, project_tree, important_files):
        prompt = f"""
You are an expert software architect.

Repository Files:
{project_tree}

Important Files:
{important_files}

User Request:
{user_request}

Analyze the repository and respond ONLY with valid JSON.

Use this exact format:

{{
  "feature": "...",
  "reason": "...",
  "files": [
    "relative/path/file1",
    "relative/path/file2"
  ],
  "steps": [
    "...",
    "..."
  ]
}}

Do not include markdown.
Do not include explanations.
Return only JSON.
"""

        response = self.llm.generate(prompt)
        
        # Strip markdown fences if present
        cleaned_response = response.strip()
        if cleaned_response.startswith("```"):
            lines = cleaned_response.splitlines()
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines and lines[-1].startswith("```"):
                lines = lines[:-1]
            cleaned_response = "\n".join(lines).strip()

        return json.loads(cleaned_response)