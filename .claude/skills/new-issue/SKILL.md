---
name: new-issue
description: Turns an idea, a bug or work found on the way into an Anatomeca issue with its labels, milestone and board status. Use it when asked to create an issue, or when a discovery must be recorded rather than done.
argument-hint: <the idea or the bug, in a few words>
---

# Create an issue

An issue states what someone observes once it is done, and how to check it. It never prescribes the code.

1. Search the open and closed issues. When one covers it, comment there instead.
2. Pick the form of `.github/ISSUE_TEMPLATE/` that fits. `gh` skips the forms, so write each label as a `###` heading.
3. Each acceptance criterion can be checked by a test, a command, or a person looking at the page. "Uses a class X" is
   not one, "the piston is at the top at 0°" is.
4. A new machine starts with an issue about its documents. Modelling comes after, when the sources are found.
5. Create it, then read it back:

```bash
gh issue create --title "<title>" --body-file <draft> --label "<kind>,<area>" --milestone "<milestone>" --project "Anatomeca"
```

Its status is Ready when nothing blocks it, Backlog otherwise. Keep it under 300 words, in English.
