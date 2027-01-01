# The narrator

Every new story gets a recording. Start it when the story is published, and put it up as soon as it has been checked.

`narrator.wav` is the master clip. Every recording is made from it, so she always sounds the same. It is a designed voice and copies nobody.

What it says: "Somebody has just picked these leaves. It's a small job, done by somebody who had done it a thousand times, and was probably thinking about something else."

1. `1-script.py` turns a story into short lines (`python3 1-script.py STORY`; spoken spellings of names are in `names.json`).
2. `2-record.py STORY` records them with Qwen3-TTS-12Hz-0.6B-Base (Apache 2.0, from Hugging Face, in `qwbase/`). About 7 minutes of work per minute of sound on 4 cores.
3. `3-check.py STORY 0 99` listens back with faster-whisper and lists differences. Numbers and names are false alarms.
   `3b-gaps.py STORY` finds long silences and stray sounds, which the word check cannot hear.
4. `4-join.py STORY` trims, levels and joins them into `nar/STORY/full.wav`. Then:

       ffmpeg -i nar/STORY/full.wav -af "acompressor=threshold=-22dB:ratio=1.8:attack=20:release=220,loudnorm=I=-18:TP=-2:LRA=9" -ar 24000 -ac 1 -b:a 56k assets/audio/STORY.mp3

Add `listen: minutes` to the story's header and build. Run the scripts from a work folder that holds `nar/ref.wav`.

After editing a story that is already recorded: copy script.json to old.json, run `1-script.py`, then `5-remap.py STORY` keeps every unchanged line and lists the ones to record again.
