"""Export public records only. This is not a native unchanged conversation export."""
import argparse
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path


def redact_credentials(text):
    count = 0
    for pattern in (
        r'\bsk-[A-Za-z0-9_-]{24,}\b',
        r'\bgh[pousr]_[A-Za-z0-9]{30,}\b',
        r'\bgithub_pat_[A-Za-z0-9_]{30,}\b',
        r'\bAKIA[0-9A-Z]{16}\b',
    ):
        text, matches = re.subn(pattern, '[REDACTED CREDENTIAL]', text)
        count += matches
    return text, count


def export(path, kind, output):
    lines = []
    times = []
    models = set()
    # JSONL separates records with LF, not the Unicode separators that can
    # legitimately occur inside a JSON string (str.splitlines splits those).
    for line in path.open():
        record = json.loads(line)
        if kind == 'codex':
            item = record.get('payload', {})
            if record.get('type') == 'turn_context' and item.get('model'):
                models.add(item['model'])
            if record.get('type') != 'response_item':
                continue
            public_message = (
                item.get('type') == 'message'
                and item.get('role') in ('user', 'assistant')
                and item.get('channel') not in ('analysis', 'summary')
            )
            public_tool = item.get('type') in (
                'custom_tool_call', 'custom_tool_call_output',
                'function_call', 'function_call_output',
            )
            if not (public_message or public_tool):
                continue
            lines.append(line)
        else:
            if record.get('type') not in ('user', 'assistant'):
                continue
            message = record.get('message', {})
            if message.get('model'):
                models.add(message['model'])
            content = message.get('content', [])
            if isinstance(content, list):
                content = [block for block in content if block.get('type') in ('text', 'tool_use', 'tool_result')]
            if not content:
                continue
            # Do not copy thinking blocks, internal request dumps, or telemetry.
            public = {
                'timestamp': record.get('timestamp'),
                'type': record['type'],
                'message': {'role': message.get('role', record['type']), 'content': content},
            }
            lines.append(json.dumps(public, ensure_ascii=False) + '\n')
        times.append(record.get('timestamp'))
    text, redactions = redact_credentials(''.join(lines))
    output.write_text(text)
    return {
        'file': output.name,
        'source_kind': kind,
        'models': sorted(models),
        'records': len(lines),
        'first_record_time': times[0] if times else None,
        'last_record_time': times[-1] if times else None,
        'credential_redactions': redactions,
        'sha256': hashlib.sha256(text.encode()).hexdigest(),
    }


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--codex', required=True, type=Path)
parser.add_argument('--claude', required=True, type=Path)
args = parser.parse_args()
destination = Path(__file__).resolve().parents[1] / 'transcripts'
records = [
    export(args.codex, 'codex', destination / 'session-01.public.jsonl'),
    export(args.claude, 'claude', destination / 'session-02.public.jsonl'),
]
manifest = {
    'format': 'Public conversation records; not native unchanged exports',
    'generated_at_utc': datetime.now(timezone.utc).isoformat(),
    'native_export_or_reviewer_acceptance_pending': True,
    'sessions': records,
}
(destination / 'manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')
print(json.dumps(manifest, indent=2))
