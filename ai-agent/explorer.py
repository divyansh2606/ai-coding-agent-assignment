from pathlib import Path


class RepositoryExplorer:
    IGNORE_DIRS = {
        ".git",
        "node_modules",
        "__pycache__",
        ".idea",
        ".vscode",
    }

    IMPORTANT_FILES = {
        "package.json",
        "README.md",
        ".env.example",
    }

    def __init__(self, repo_path):
        self.repo_path = Path(repo_path)

    def get_project_tree(self):
        files = []

        for path in self.repo_path.rglob("*"):
            if not path.is_file():
                continue

            if any(part in self.IGNORE_DIRS for part in path.parts):
                continue

            files.append(str(path.relative_to(self.repo_path)))

        return sorted(files)

    def read_important_files(self):
        result = {}

        for path in self.repo_path.rglob("*"):
            if (
                path.is_file()
                and path.name in self.IMPORTANT_FILES
            ):
                try:
                    result[str(path.relative_to(self.repo_path))] = path.read_text(
                        encoding="utf-8"
                    )
                except Exception:
                    pass

        return result

    def read_file(self, relative_path):
        path = self.repo_path / relative_path
        return path.read_text(encoding="utf-8")

    def write_file(self, relative_path, content):
        path = self.repo_path / relative_path
        path.write_text(content, encoding="utf-8")