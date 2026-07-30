from summarizer import Summarizer
import json

from explorer import RepositoryExplorer
from planner import Planner
from modifier import Modifier

USER_REQUEST = "Improve the application so users can better organise and search their notes."

REPO_PATH = "../node-easy-notes-app"
summarizer = Summarizer()

def main():
    explorer = RepositoryExplorer(REPO_PATH)
    planner = Planner()
    modifier = Modifier()

    print("=" * 80)
    print("🔍 Exploring Repository")
    print("=" * 80)

    project_tree = explorer.get_project_tree()
    important_files = explorer.read_important_files()

    print(f"Found {len(project_tree)} files")

    print("\n" + "=" * 80)
    print("🧠 Planning")
    print("=" * 80)

    plan = planner.create_plan(
        USER_REQUEST,
        "\n".join(project_tree),
        json.dumps(important_files, indent=2),
    )

    print(json.dumps(plan, indent=2))

    print("\n" + "=" * 80)
    print("✏️ Modifying Files")
    print("=" * 80)

    modified_files = []

    for file_path in plan["files"]:
        print(f"\nProcessing: {file_path}")

        content = explorer.read_file(file_path)

        updated_content = modifier.modify(
            USER_REQUEST,
            file_path,
            content,
        )

        explorer.write_file(file_path, updated_content)

        modified_files.append(file_path)

        print("✅ Updated")

    summary = summarizer.summarize(
        plan,
        modified_files,
    )

    print(summary)


if __name__ == "__main__":
    main()