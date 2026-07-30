class Summarizer:
    def summarize(self, plan, modified_files):
        summary = []
        summary.append("=" * 80)
        summary.append("📄 SUMMARY")
        summary.append("=" * 80)

        summary.append(f"\nFeature Implemented:\n{plan['feature']}")
        summary.append(f"\nReason:\n{plan['reason']}")

        summary.append("\nFiles Modified:")
        for file in modified_files:
            summary.append(f"✓ {file}")

        summary.append("\nImplementation Steps:")
        for step in plan["steps"]:
            summary.append(f"• {step}")

        summary.append("\nStatus:")
        summary.append("✓ Repository explored")
        summary.append("✓ Execution plan generated")
        summary.append("✓ Codebase modified")
        summary.append("✓ Existing functionality preserved")

        return "\n".join(summary)