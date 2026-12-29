# /// script
# requires-python = ">=3.12"
# dependencies = ["pillow"]
# ///
"""サブエージェントの記録 (JSONL) から、公開用の作業ログと画像を取り出す。

使い方: uv run extract-log.py <id> <agent.jsonl> <作業フォルダ>

- 残すもの: 指示、エージェントの発言、ツールの呼び出しと結果、エージェントが見た画像、使ったトークン数
- 省くもの: モデルの思考、Claude Code が自動で差し込む文、長い出力の途中
- 置き換えるもの: 作業フォルダのパスを /work に、ユーザー名を user に
"""

import base64
import getpass
import io
import json
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path

from PIL import Image

OUTPUT_LIMIT = 2500
entry_id, source, workspace = sys.argv[1], Path(sys.argv[2]), sys.argv[3].rstrip("/")
root = Path(__file__).parent
image_dir = root / "logs" / entry_id
shutil.rmtree(image_dir, ignore_errors=True)
image_dir.mkdir(parents=True)


def clean(text: str) -> str:
    text = re.sub(r"<system-reminder>.*?</system-reminder>\s*", "", text, flags=re.S)
    text = re.sub(r"<persisted-output>\s*Output too large \((.*?)\).*?Preview \(first .*?\):\s*(.*?)</persisted-output>", r"\2(全体で \1。モデルに渡ったのは先頭だけ)", text, flags=re.S)
    text = re.sub(r"(/private)?" + re.escape(workspace.removeprefix("/private")), "/work", text)
    text = re.sub(r"\S*/(tool-results|scratchpad)/", "/tmp/", text)
    text = text.replace(str(Path.home()), "~")
    return re.sub(rf"\b{re.escape(getpass.getuser())}\b", "user", text).strip()


def shorten(text: str) -> str:
    if len(text) <= OUTPUT_LIMIT:
        return text
    head, tail = text[: OUTPUT_LIMIT * 2 // 3], text[-OUTPUT_LIMIT // 3 :]
    return f"{head}\n... ({len(text) - len(head) - len(tail):,} 文字を省略) ...\n{tail}"


def save_image(data: str) -> dict:
    image = Image.open(io.BytesIO(base64.b64decode(data))).convert("RGB")
    image.thumbnail((720, 720), Image.LANCZOS)
    name = f"{len(list(image_dir.iterdir())) + 1:02}.webp"
    image.save(image_dir / name, quality=78)
    return {"image": name, "size": list(image.size)}


steps, calls, usage = [], {}, {}
start = last = None
model = None
for line in source.read_text().splitlines():
    row = json.loads(line)
    if row.get("type") not in ("user", "assistant") or row.get("isCompactSummary"):
        continue
    # 後から送った修正指示は、自動の文と同じ isMeta だが origin で見分けられる
    revision = (row.get("origin") or {}).get("kind") == "coordinator"
    if row.get("isMeta") and not revision:
        continue
    now = datetime.fromisoformat(row["timestamp"])
    start = start or now
    if revision and steps and steps[-1]["kind"] == "say":
        # 報告してから修正指示が届くまでの待ち時間は、作業時間に数えない
        start += now - last
    last = now
    at = round((now - start).total_seconds())
    message = row["message"]
    content = message["content"]
    if revision:
        text = content if isinstance(content, str) else "\n".join(b.get("text", "") for b in content)
        text = re.sub(r"^The coordinator sent a message.*?:\n", "", text)
        steps.append({"at": at, "kind": "ask", "text": clean(re.sub(r"\n\nAddress this before com.*", "", text, flags=re.S))})
        continue
    if isinstance(content, str):
        content = [{"type": "text", "text": content}]
    if row["type"] == "assistant":
        model = message.get("model") or model
        usage[message["id"]] = message.get("usage", {})
    for block in content:
        match block["type"]:
            case "text":
                if text := clean(block["text"]):
                    steps.append({"at": at, "kind": "say" if row["type"] == "assistant" else "ask", "text": text})
            case "tool_use":
                args = block["input"]
                if block["name"] == "SubagentHandback":  # 最終報告は発言として扱う
                    steps.append({"at": at, "kind": "say", "text": clean(args["message"])})
                    calls[block["id"]] = {}
                    continue
                step = {"at": at, "kind": "tool", "tool": block["name"]}
                if note := args.get("description"):
                    step["note"] = note
                if block["name"] == "Bash":
                    step["input"] = clean(args["command"])
                elif block["name"] == "Edit":
                    step["file"] = clean(args["file_path"])
                    step["input"] = clean("\n".join(["- " + x for x in args["old_string"].split("\n")] + ["+ " + x for x in args["new_string"].split("\n")]))
                elif "file_path" in args:
                    step["file"] = clean(args["file_path"])
                    if "content" in args:
                        step["input"] = clean(args["content"])
                else:
                    step["input"] = clean(json.dumps(args, ensure_ascii=False))
                steps.append(step)
                calls[block["id"]] = step
            case "tool_result":
                step = calls[block["tool_use_id"]]
                result = block["content"]
                parts = [{"type": "text", "text": result}] if isinstance(result, str) else result
                if block.get("is_error"):
                    step["error"] = True
                texts = []
                for part in parts:
                    if part["type"] == "image":
                        step.setdefault("images", []).append(save_image(part["source"]["data"]))
                    elif part["type"] == "text":
                        texts.append(clean(part["text"]))
                if output := shorten("\n".join(t for t in texts if t)):
                    step["output"] = output

summary = {
    "model": model,
    "seconds": steps[-1]["at"],
    "tools": sum(s["kind"] == "tool" for s in steps),
    "outputTokens": sum(u.get("output_tokens", 0) for u in usage.values()),
}
(root / "logs" / f"{entry_id}.json").write_text(json.dumps({**summary, "steps": steps}, ensure_ascii=False, indent=1) + "\n")
print(entry_id, summary, f"steps={len(steps)}", f"images={len(list(image_dir.iterdir()))}")
