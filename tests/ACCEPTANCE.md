# Independent acceptance protocol

These cases are a protocol, not proof of execution. Record browser/version, exact source SHA, initial state, observations and screenshots. Never mark a case passed from source inspection alone. Use an isolated SENTINEL origin. All fixtures below are synthetic QA inputs, not business findings.

| Case | Action and required result |
|---|---|
| UI-01 | Fresh origin: all dashboard counters derive from empty collections; useful calls to action; no fabricated posture score. |
| UI-02 | Create one asset, risk linked to it, incident and task linked to risk. Reload; all exact fields persist. Edit each, reload again and verify. |
| UI-03 | Open delete and cancel: data unchanged. Confirm deletion of incident/task: record disappears and reload preserves deletion. |
| UI-04 | Try deleting risk with a task: refuse with explanation, preserving both. Reassign/remove task, then delete risk. Delete asset: related risk/incident remain but asset association is cleared and explained. |
| UI-05 | Required whitespace, overlong text, score 0/6, malformed date and missing risk link are refused close to the field; valid values save. |
| UI-06 | Use `<img src=x onerror=alert(1)>` as an asset name and `<script>window.pwned=true</script>` as notes. List, form, report and backup display inert text; no executable nodes or handler. |
| UI-07 | Export backup, modify one record, restore with confirmation; all collections round-trip. Rejected invalid JSON, unknown version, extra field, dangling reference and oversized file leave pre-import records unchanged after reload. |
| UI-08 | Simultaneously edit workspace in two tabs; a stale save cannot silently overwrite another tab's committed changes. Show recovery error and refresh. |
| UI-09 | Navigate all destinations using keyboard; focused element visible; dialogs trap focus, Escape cancels and returns focus; browser back and direct destinations work as designed. |
| UI-10 | French/English switch covers all navigation, forms, errors, empty states, report, confirmation and status text without replacing user content. Preference persists on reload. |
| UI-11 | Viewport widths 320, 390, 430, 768, 1440 px: dashboard, lists, longest text, dialogs, settings and report have no horizontal page overflow. Capture genuine screenshots. |
| UI-12 | `prefers-reduced-motion: reduce`: animation/transition settings reduced; no blocking splash or continuous decorative motion. Check zoom at 200%. |
| UI-13 | After initial successful load and worker activation, disable network and reload an existing route. App opens, existing records remain, offline CRUD works. Reconnect with no data loss. Distinguish browser lab from physical iPhone. |
| UI-14 | Manifest loads, correct icon PNG sizes, scope/start URL, versioned cache; new release updates do not delete local data. |
| UI-15 | Print/report includes actual records, score/level, status, links and date; no navigation/action controls in printable pages; save or download report and inspect. |
| UI-16 | Screen-reader names, form label relationships, error announcements, contrast pairs and 44 px controls; record automated versus manual checks separately. |
| UI-17 | Storage-denied/quota error: no false success or destructive reset; existing state preserved and actionable message. |
| PERF-01 | Record actual cold/warm timings and payload bytes; lab conditions stated. Do not infer field INP/LCP/CLS or invent a Lighthouse score. |
| SEC-01 | Inspect local served headers, CSP and network requests passively; no secrets, analytics or unapproved third-party calls. Record unavailable scanners explicitly. |

Node model tests independently cover data rules but do not attest IndexedDB durability, transaction rollback in a browser or DOM rendering safety. The static gate is a bounded source check and is not ZAP/Bandit or a formal security certification.
