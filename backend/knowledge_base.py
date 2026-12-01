
import os
import re
import glob
from dataclasses import dataclass
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DOCS_DIR = os.path.join(BASE_DIR, "course_docs")


@dataclass
class Doc:
    name: str
    text: str
    date: datetime | None
    version: str | None
    superseded: bool = False


DATE_RE = re.compile(
    r"(?:updated|effective|last revised|date)\s*[:\-]?\s*"
    r"(\d{1,2}\s\w+\s\d{4}|\d{4}-\d{2}-\d{2})",
    re.I,
)

VER_RE = re.compile(r"version\s*[:\-]?\s*([\d.]+)", re.I)


def parse_date(date_string):
    for fmt in ("%d %B %Y", "%Y-%m-%d", "%d %b %Y"):
        try:
            return datetime.strptime(date_string.strip(), fmt)
        except ValueError:
            pass
    return None


def load_docs(folder=DOCS_DIR):
    docs = []

    for path in sorted(glob.glob(os.path.join(folder, "*.txt"))):
        with open(path, encoding="utf-8") as f:
            text = f.read()

        date_match = DATE_RE.search(text)
        version_match = VER_RE.search(text)

        doc = Doc(
            name=os.path.basename(path),
            text=text,
            date=parse_date(date_match.group(1)) if date_match else None,
            version=version_match.group(1) if version_match else None,
        )

        if re.search(
            r"(superseded|obsolete|no longer valid|replaced by)",
            text,
            re.I,
        ):
            doc.superseded = True

        docs.append(doc)

    return docs


def build_context(docs):
    ordered = sorted(
        docs,
        key=lambda d: d.date or datetime.min,
        reverse=True,
    )

    parts = []

    for doc in ordered:
        status = (
            "SUPERSEDED"
            if doc.superseded
            else "CURRENT/UNMARKED"
        )

        header = (
            f"FILE: {doc.name}\n"
            f"DATE: {doc.date.date() if doc.date else 'Unknown'}\n"
            f"VERSION: {doc.version or 'Unknown'}\n"
            f"STATUS: {status}\n"
        )

        parts.append(f"{header}\n{doc.text}\n")

    return "\n".join(parts)


KB_DOCS = load_docs()
KB_CONTEXT = build_context(KB_DOCS)

# Display detected documents in the backend terminal
print("\n--- KNOWLEDGE BASE LOADED ---")

for doc in KB_DOCS:
    print(
        f"[KB] {doc.name} | "
        f"date={doc.date} | "
        f"version={doc.version} | "
        f"superseded={doc.superseded}"
    )

print(f"Total documents loaded: {len(KB_DOCS)}")
