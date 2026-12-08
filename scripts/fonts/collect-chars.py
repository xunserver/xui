#!/usr/bin/env python3
"""Collect every non-ASCII character used by the docs site plus GB2312 level-1.

Run from the repository root. The output feeds pyftsubset; see README.md.
"""

import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

ROOTS = [
    "apps/docs/src",
    "apps/docs/index.html",
    "apps/docs/public/components.json",
    "apps/docs/public/llms.txt",
    "apps/docs/public/llms-en.txt",
    "docs/components",
]

SUFFIXES = (".md", ".ts", ".tsx", ".css", ".html", ".json", ".txt", ".yml", ".mjs")


def content_characters():
    chars = set()
    for root in ROOTS:
        absolute = os.path.join(ROOT, root)
        if os.path.isfile(absolute):
            files = [absolute]
        else:
            files = [
                os.path.join(directory, name)
                for directory, _, names in os.walk(absolute)
                for name in names
                if name.endswith(SUFFIXES)
            ]
        for file in files:
            try:
                text = open(file, encoding="utf-8").read()
            except UnicodeDecodeError:
                continue
            chars.update(char for char in text if ord(char) > 0x7F)
    return chars


def common_characters():
    chars = set()
    # GB2312 level-1: 3755 common simplified Chinese characters.
    for high in range(0xB0, 0xD8):
        for low in range(0xA1, 0xFF):
            try:
                chars.add(bytes([high, low]).decode("gb2312"))
            except UnicodeDecodeError:
                pass
    # CJK punctuation, fullwidth forms, and Western punctuation used by copy.
    for start, end in ((0x3000, 0x303F), (0xFF00, 0xFFEF), (0x2000, 0x206F), (0x00A0, 0x00FF)):
        for codepoint in range(start, end + 1):
            chars.add(chr(codepoint))
    return chars


def main():
    chars = content_characters() | common_characters()
    ordered = sorted((char for char in chars if char.isprintable()), key=ord)
    output = os.path.join(ROOT, "scripts/fonts/subset-chars.txt")
    with open(output, "w", encoding="utf-8") as file:
        file.write("".join(ordered))
    cjk = sum(1 for char in ordered if "一" <= char <= "鿿")
    print(f"wrote {len(ordered)} characters ({cjk} CJK unified) to {output}")


if __name__ == "__main__":
    main()
