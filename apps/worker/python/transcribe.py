"""Create a timestamped transcript with a small CPU-friendly Whisper model."""

import json
import sys
from pathlib import Path

from faster_whisper import WhisperModel


def transcribe(audio_path, output_path):
    model = WhisperModel("tiny", device="cpu", compute_type="int8")
    segments, info = model.transcribe(str(audio_path), vad_filter=True)

    transcript = {
        "language": info.language,
        "language_probability": info.language_probability,
        "segments": [
            {
                "start": round(segment.start, 3),
                "end": round(segment.end, 3),
                "text": segment.text.strip(),
            }
            for segment in segments
        ],
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(transcript, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(f"Transcript saved: {output_path}")
    print(f"Detected language: {info.language}")
    print(f"Segments: {len(transcript['segments'])}")


def main():
    if len(sys.argv) != 3:
        print(
            "Usage: python transcribe.py <audio-or-video-file> <output.json>",
            file=sys.stderr,
        )
        return 2

    audio_path = Path(sys.argv[1]).expanduser().resolve()
    output_path = Path(sys.argv[2]).expanduser().resolve()

    if not audio_path.is_file():
        print(f"Input file not found: {audio_path}", file=sys.stderr)
        return 2

    try:
        transcribe(audio_path, output_path)
    except ImportError:
        print(
            "faster-whisper is missing. Install it with: python -m pip install faster-whisper",
            file=sys.stderr,
        )
        return 1
    except Exception as error:
        print(f"Transcription failed: {error}", file=sys.stderr)
        return 1

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
