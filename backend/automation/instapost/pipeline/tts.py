"""Natural voiceover with word timings (Microsoft neural voices via edge-tts, free, no key).
Usage: python tts.py <in.json> <out_dir>   in.json = {"voice": "...", "rate": "+8%", "lines": ["...", ...]}
Writes line-<i>.mp3 per line and words.json = [[{"w": word, "s": start_sec, "e": end_sec}, ...], ...] (times inside each line)."""
import asyncio, json, sys, os
import edge_tts

async def one(text, voice, rate, path, pitch="+0Hz", volume="+0%"):
    words = []
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, volume=volume, boundary="WordBoundary")
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append({"w": ch["text"], "s": round(s, 3), "e": round(s + ch["duration"] / 1e7, 3)})
    return words

async def main():
    cfg = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    allw = []
    voices = [cfg.get("voice", "en-IN-PrabhatNeural")] + cfg.get("fallbacks", ["en-IN-PrabhatNeural", "en-IN-NeerjaNeural"])
    for v in voices:
        try:
            ws = []
            for i, line in enumerate(cfg["lines"]):
                for attempt in range(3):
                    try:
                        ws.append(await one(line, v, cfg.get("rate", "+6%"), os.path.join(out, f"line-{i}.mp3"), cfg.get("pitch", "+0Hz"), cfg.get("volume", "+0%")))
                        break
                    except Exception:
                        if attempt == 2: raise
                        await asyncio.sleep(3)
            allw = ws
            print("voice:", v)
            break
        except Exception as e:
            print("voice failed:", v, e)
    if not allw: raise SystemExit("no voice worked")
    json.dump(allw, open(os.path.join(out, "words.json"), "w"))

asyncio.run(main())
