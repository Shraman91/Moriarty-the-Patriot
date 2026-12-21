export const campaignSolutions: Record<string, Record<string, string>> = {
  "clockmakers-cipher": {
    "bell-sequence": "limit = int(input())\nfor tick in range(1, limit + 1):\n    print(tick)",
    "clock-hall-card": "def decode(mark):\n    copy = \"\"\n    for character in mark:\n        if character != \"-\":\n            copy += character\n    return copy",
    "repair-the-counter": "turns = int(input())\nwhile turns > 0:\n    print(turns)\n    turns -= 1",
    "strike-counter": "def count_strikes(strip):\n    count = 0\n    for mark in strip:\n        if mark == \"X\":\n            count += 1\n    return count",
    "spring-loft-card": "def decode(text):\n    copy = \"\"\n    for character in text:\n        copy = character + copy\n    return copy",
    "regulator-run": "initials = input()\ncount = int(input())\nfor tick in range(1, count + 1):\n    print(initials.upper(), tick)",
    "regulator-card": "def decode(text):\n    return text[::2]"
  },
  "forgers-workshop": {
    "label-the-warrant": "def warrant_label(district, serial):\n    return district.upper() + \"-\" + str(serial)",
    "print-room-card": "def decode(left, right):\n    return left + right",
    "batch-number": "batch = 48\n\ndef batch_ref(prefix, number):\n    return prefix + str(number)",
    "file-the-counterfoil": "def warrant_label(district, serial):\n    return district.upper() + \"-\" + str(serial)\n\ndef file_label(place, number):\n    return \"FILE \" + warrant_label(place, number)",
    "ink-store-card": "def decode(strip, length):\n    return strip[:length]",
    "compare-impressions": "def normalize(label):\n    return label.strip().upper()\n\ndef compare_labels(first, second):\n    if normalize(first) == normalize(second):\n        return \"same\"\n    return \"different\"",
    "press-letter-card": "def headline(left, right):\n    return left + \" \" + right\n\ndef decode(first, second):\n    return headline(second, first)"
  },
  "archive-of-shadows": {
    "count-the-claims": "def count_claims(codes, target):\n    count = 0\n    for code in codes:\n        if code == target:\n            count += 1\n    return count",
    "catalogue-card": "def decode(parts):\n    return \" \".join(parts)",
    "repair-the-index": "def lookup_ward(wards, code):\n    return wards.get(code, \"unknown\")",
    "add-the-ward": "def total_for(entries, ward):\n    total = 0\n    for entry in entries:\n        if entry[\"ward\"] == ward:\n            total += entry[\"amount\"]\n    return total",
    "stack-room-card": "def decode(phrases, tag):\n    return phrases.get(tag, \"\")",
    "audit-disbursements": "def audit_grants(codes, payees, recipient):\n    matches = []\n    for code in codes:\n        if payees.get(code, \"\") == recipient:\n            matches.append(code)\n    return matches",
    "register-card": "def decode(words, keys):\n    parts = []\n    for key in keys:\n        parts.append(words[key])\n    return \" \".join(parts)"
  },
  "saboteur": {
    "repair-the-template": "def label_author(record):\n    return record[\"author\"]",
    "last-known-entry": "def last_event(events):\n    if len(events) == 0:\n        return \"no entry\"\n    return events[len(events) - 1]",
    "boiler-card": "def decode(tokens):\n    parts = []\n    for token in tokens:\n        if token != \"\":\n            parts.append(token)\n    return \" \".join(parts)",
    "repair-the-threshold": "def alarm_count(readings, cutoff):\n    total = 0\n    for reading in readings:\n        if reading >= cutoff:\n            total += 1\n    return total",
    "find-first-warning": "def first_warning(records, cutoff):\n    for record in records:\n        if record[\"reading\"] >= cutoff:\n            return record[\"name\"]\n    return \"clear\"",
    "circuit-card": "def decode(rows, tag):\n    for row in rows:\n        if row[\"tag\"] == tag:\n            return row[\"text\"]\n    return \"\"",
    "repair-attribution": "def label_source(record):\n    author = record.get(\"author\", \"\")\n    if not author:\n        return \"unidentified\"\n    return author",
    "compare-the-reports": "def changed_rows(records):\n    changed = []\n    for row in records:\n        author = row.get(\"author\", \"\")\n        if author != \"\" and author != row[\"claimed\"]:\n            changed.append(row[\"id\"])\n    return changed",
    "control-card": "def decode(records):\n    parts = []\n    for row in records:\n        if row[\"status\"] == \"original\":\n            parts.append(row[\"word\"])\n    return \" \".join(parts)"
  },
  "moriartys-loop": {
    "open-dispatch-routes": "def open_routes(routes, deadline):\n    open_names = []\n    for route in routes:\n        if route.get(\"cleared\", False) and route[\"minutes\"] <= deadline:\n            open_names.append(route[\"name\"])\n    return open_names",
    "roof-card": "def decode(words, positions):\n    parts = []\n    for position in positions:\n        parts.append(words[position])\n    return \" \".join(parts)",
    "repair-relief-total": "def verified_total(entries):\n    total = 0\n    for entry in entries:\n        if entry.get(\"verified\", False):\n            total += entry[\"amount\"]\n    return total",
    "build-ward-tallies": "def ward_totals(entries):\n    totals = {}\n    for entry in entries:\n        if entry.get(\"verified\", False):\n            ward = entry[\"ward\"]\n            totals[ward] = totals.get(ward, 0) + entry[\"amount\"]\n    return totals",
    "vault-letter-card": "def decode(words, tags):\n    parts = []\n    for tag in tags:\n        if tag in words:\n            parts.append(words[tag])\n    return \" \".join(parts)",
    "verified-exhibits": "def verified_ids(rows):\n    accepted = []\n    for row in rows:\n        code = row[\"id\"]\n        if row.get(\"verified\", False) and code not in accepted:\n            accepted.append(code)\n    return accepted",
    "format-the-caption": "def docket_line(code, title):\n    return code + \": \" + title",
    "assemble-docket": "def docket_line(code, title):\n    return code + \": \" + title\n\ndef assemble_docket(rows, titles):\n    seen = []\n    lines = []\n    for row in rows:\n        code = row[\"id\"]\n        if row.get(\"verified\", False) and code in titles and code not in seen:\n            seen.append(code)\n            lines.append(docket_line(code, titles[code]))\n    return \"\\n\".join(lines)",
    "last-card": "def decode(panels, order):\n    parts = []\n    for key in order:\n        if key in panels:\n            parts.append(panels[key])\n    return \" \".join(parts)"
  }
};
