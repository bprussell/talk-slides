"""Render script.json to a two-voice podcast MP3 with edge-tts and ffmpeg.

Usage (from this folder): uv run --with edge-tts python build.py
Segments are cached in segments/; delete a segment's file to re-render that line.
"""
import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts

HERE = Path(__file__).parent
VOICES = {"H": "en-US-AvaMultilingualNeural", "P": "en-US-AndrewMultilingualNeural"}
SEG = HERE / "segments"


async def render(lines):
    SEG.mkdir(exist_ok=True)
    for i, (speaker, text) in enumerate(lines):
        out = SEG / f"{i:03d}.mp3"
        if out.exists():
            continue
        for attempt in range(5):
            try:
                await edge_tts.Communicate(text, VOICES[speaker]).save(str(out))
                break
            except edge_tts.exceptions.NoAudioReceived:
                out.unlink(missing_ok=True)
                await asyncio.sleep(2 * (attempt + 1))
        else:
            raise RuntimeError(f"segment {i} failed")


def main():
    lines = json.loads((HERE / "script.json").read_text(encoding="utf-8"))
    asyncio.run(render(lines))
    silence = SEG / "silence.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                    "-t", "0.45", "-c:a", "libmp3lame", str(silence)], check=True)
    listing = SEG / "list.txt"
    entries = []
    for i in range(len(lines)):
        entries += [f"file '{(SEG / f'{i:03d}.mp3').as_posix()}'", f"file '{silence.as_posix()}'"]
    listing.write_text("\n".join(entries), encoding="utf-8")
    out = HERE / "radar-rundown-instructions-to-checks.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-c:a", "libmp3lame", "-b:a", "96k", str(out)], check=True)
    print(out)


if __name__ == "__main__":
    main()
