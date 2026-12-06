"""Read one structured synthetic request from stdin and emit one JSON response."""
import json
import sys

from . import RequestError, analyze


def unique_fields(pairs):
    document = {}
    for key, value in pairs:
        if key in document:
            raise RequestError("Duplicate JSON field")
        document[key] = value
    return document


def main():
    try:
        payload = sys.stdin.buffer.read(65537)
        if len(payload) > 65536:
            raise RequestError("Request is larger than 64 KiB")
        request = json.loads(payload.decode("utf-8"), object_pairs_hook=unique_fields)
        result = analyze(request)
    except (ValueError, RecursionError) as error:
        # Avoid reflecting arbitrary input or potentially private content.
        safe = str(error) if isinstance(error, RequestError) else "Invalid JSON request"
        print(json.dumps({"version": 1, "error": safe}))
        return 2
    print(json.dumps(result, sort_keys=True))
    return 0


if __name__ == "__main__":
    sys.exit(main())
