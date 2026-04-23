import asyncio
import json
import tempfile
from pathlib import Path

from app.core.config import get_settings
from app.core.logging import get_logger


settings = get_settings()
logger = get_logger(__name__)


class StaticAnalysisIntegration:
    async def run(self, language: str, code: str) -> dict:
        normalized = language.lower()
        if normalized == "python":
            return await self._run_pylint(code)
        if normalized in {"javascript", "typescript", "js", "ts", "tsx", "jsx"}:
            return await self._run_eslint(code)
        return {"tool": "none", "issues": [], "summary": "No static analyzer configured for this language."}

    async def _run_pylint(self, code: str) -> dict:
        with tempfile.TemporaryDirectory() as temp_directory:
            file_path = Path(temp_directory) / "submission.py"
            file_path.write_text(code, encoding="utf-8")
            command = [
                "python",
                "-m",
                "pylint",
                str(file_path),
                "--output-format=json",
            ]
            return await self._execute_command(command=command, tool_name="pylint")

    async def _run_eslint(self, code: str) -> dict:
        with tempfile.TemporaryDirectory() as temp_directory:
            file_path = Path(temp_directory) / "submission.js"
            config_path = Path(temp_directory) / "eslint.config.mjs"
            file_path.write_text(code, encoding="utf-8")
            config_path.write_text(
                """
                export default [
                  {
                    files: ["**/*.js"],
                    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
                    rules: {
                      "no-unused-vars": "warn",
                      "no-undef": "error"
                    }
                  }
                ];
                """.strip(),
                encoding="utf-8",
            )
            command = [
                "npx",
                "eslint",
                str(file_path),
                "--config",
                str(config_path),
                "--format",
                "json",
            ]
            return await self._execute_command(command=command, tool_name="eslint")

    async def _execute_command(self, command: list[str], tool_name: str) -> dict:
        try:
            process = await asyncio.create_subprocess_exec(
                *command,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            stdout, stderr = await asyncio.wait_for(
                process.communicate(),
                timeout=settings.static_analysis_timeout_seconds,
            )
        except (FileNotFoundError, asyncio.TimeoutError) as exc:
            logger.warning("static_analysis_unavailable", extra={"tool": tool_name, "error": str(exc)})
            return {
                "tool": tool_name,
                "issues": [],
                "summary": f"{tool_name} could not be executed: {exc}",
            }

        parsed_output = []
        if stdout:
            try:
                parsed_output = json.loads(stdout.decode("utf-8"))
            except json.JSONDecodeError:
                parsed_output = [{"raw": stdout.decode("utf-8")}]

        return {
            "tool": tool_name,
            "returncode": process.returncode,
            "issues": parsed_output,
            "stderr": stderr.decode("utf-8"),
            "summary": f"{tool_name} finished with return code {process.returncode}",
        }
