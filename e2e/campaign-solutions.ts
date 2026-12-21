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
  }
};
