"""Build src/data/seed.json from Audius (full songs) + iTunes (art/genre/preview).

Stdlib only. Run: python scripts/build_seed.py
"""
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from pathlib import Path

AUDIUS = "https://api.audius.co/v1"
APP = "audora"
OUT = Path(__file__).resolve().parent.parent / "src" / "data" / "seed.json"
GENRES = ["Electronic", "Hip-Hop/Rap", "Alternative", "Lo-Fi"]
ARTISTS_PER_GENRE = 2
MAX_FOLLOWERS = 3000
# Slot 0 is the demo's underground artist (A1).
LISTENERS = [4200, 48000, 7800, 132000, 2900, 26500, 9100, 61000]
# Keep the demo clean: no unlicensed-looking remixes, no profanity on the projector.
SKIP_TITLE = re.compile(r"remix|bootleg|flip\b|edit\b|cover\b|mashup|type beat|snippet|\bmix\b|preview|demo\b|fuck|shit|bitch|nigg|sex", re.I)
MOODS = {"Electronic": "Energizing", "Hip-Hop/Rap": "Gritty", "Alternative": "Melancholy", "Lo-Fi": "Peaceful"}
# (staked, entry listeners): at 4.2K listeners the user's 100 ranks 6th, after +100K 3rd.
BACKERS = [("nova", 200, 500), ("kestrel", 80, 1000), ("juno", 70, 1000), ("orbit", 60, 500), ("mothlamp", 50, 600)]

# (id, name, avatar colour, genre weights, mood weights)
FRIENDS = [
    ("f-maya", "Maya", "#f472b6", {"Electronic": 8, "Lo-Fi": 2}, {"Excited": 6, "Energizing": 4}),
    ("f-jordan", "Jordan", "#60a5fa", {"Hip-Hop/Rap": 8}, {"Cool": 5, "Empowering": 3, "Defiant": 1}),
    ("f-priya", "Priya", "#fbbf24", {"Lo-Fi": 8, "Electronic": 1}, {"Peaceful": 6, "Easygoing": 4}),
    ("f-theo", "Theo", "#a78bfa", {"Alternative": 8, "Hip-Hop/Rap": 1}, {"Defiant": 5, "Romantic": 4}),
    ("f-sam", "Sam", "#34d399", {"Electronic": 4, "Hip-Hop/Rap": 4, "Alternative": 2}, {"Energizing": 3, "Cool": 3, "Excited": 2}),
    ("f-dex", "Dex", "#fb7185", {"Alternative": 6, "Electronic": 1}, {"Defiant": 6}),
]

# Listeners for the six months before the first visit, oldest first, in the same order as LISTENERS.
HISTORY = [
    [1000, 1400, 2100, 2300, 2700, 3100],
    [150000, 300000, 480000, 260000, 90000, 52000],
    [3000, 3600, 4300, 5000, 6000, 6900],
    [124000, 127000, 125000, 129000, 128000, 130000],
    [900, 1100, 1500, 2000, 2100, 2500],
    [60000, 140000, 265000, 150000, 60000, 31000],
    [5000, 5600, 6100, 6900, 7300, 8100],
    [36000, 40000, 46000, 50000, 54000, 58000],
]

# (balance, spent, banners owned, banner shown, [(artist index, Auds in, month invested: -1 is last month)])
WALLETS = {
    "f-maya": (6, 20, ["b-moss"], "b-moss", [(0, 10, -4)]),
    "f-jordan": (14, 12, ["b-lanterns"], "b-lanterns", [(2, 8, -2)]),
    "f-priya": (2, 55, ["b-orbit", "b-moss"], "b-orbit", [(7, 12, -5)]),
    "f-theo": (20, 8, ["b-tide"], "b-tide", [(4, 5, -3)]),
    "f-sam": (9, 0, [], None, [(1, 6, -1)]),
    "f-dex": (0.3, 0, [], None, [(5, 30, -4), (1, 10, -3)]),
}


def friend(spec, artists, tracks):
    """Now playing is the track that scores highest on the friend's taste."""
    friend_id, name, color, genre, mood = spec
    best = max(tracks, key=lambda t: genre.get(t["genre"], 0) + mood.get(t["mood"], 0))
    balance, spent, owned, banner, lots = WALLETS[friend_id]
    wallet = {"balance": balance, "spent": spent, "owned": owned, "banner": banner,
              "lots": [{"artistId": artists[i]["id"], "amount": amount, "month": month} for i, amount, month in lots]}
    return {"id": friend_id, "name": name, "color": color, "taste": {"genre": genre, "mood": mood}, "nowPlaying": best["id"], "wallet": wallet}


def request(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": "audora-seed/0.1", **(headers or {})})
    return urllib.request.urlopen(req, timeout=20)


def get_json(url, params):
    with request(f"{url}?{urllib.parse.urlencode(params)}") as res:
        return json.load(res)


def audius(path, **params):
    return get_json(f"{AUDIUS}{path}", {**params, "app_name": APP}).get("data") or []


def is_audio(track_id):
    """Fetch the first 4 KB of the stream and confirm it is audio."""
    try:
        with request(f"{AUDIUS}/tracks/{track_id}/stream?app_name={APP}", {"Range": "bytes=0-4095"}) as res:
            kind = res.headers.get("Content-Type", "")
            head = res.read(4096)
    except Exception:
        return False
    magic = head[:3] == b"ID3" or head[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2") or head[4:8] == b"ftyp"
    return len(head) > 1000 and (kind.startswith("audio/") or magic)


def usable(t):
    return (
        t.get("is_streamable")
        and not t.get("is_stream_gated")
        and t.get("artwork")
        and 90 <= (t.get("duration") or 0) <= 420
        and not SKIP_TITLE.search(t["title"])
    )


def working_image(images):
    """Audius content nodes are sometimes down, so try the mirrors too."""
    if not images:
        return None
    url = images.get("480x480")
    path = urllib.parse.urlparse(url).path
    for candidate in [url] + [m + path for m in images.get("mirrors", [])]:
        try:
            with request(candidate) as res:
                if res.headers.get("Content-Type", "").startswith("image/"):
                    return candidate
        except Exception:
            pass
    return None


def norm(s):
    s = unicodedata.normalize("NFKD", s).lower()
    s = re.sub(r"\(.*?\)|\[.*?\]", "", s)
    return "".join(c for c in s if c.isalnum())


def itunes_match(artist, title):
    """Only an exact artist + title match counts; a near miss would show the wrong song."""
    time.sleep(3)  # iTunes allows about 20 calls a minute
    try:
        results = get_json(
            "https://itunes.apple.com/search",
            {"term": f"{artist} {title}", "entity": "song", "limit": 10},
        )["results"]
    except Exception as err:
        print(f"  iTunes lookup failed for {title!r}: {err}")
        return None
    for r in results:
        if norm(r.get("artistName", "")) == norm(artist) and norm(r.get("trackName", "")) == norm(title):
            return r
    return None


def build_track(raw, genre, artist_id, skipped):
    art = working_image(raw["artwork"])
    if not art or not is_audio(raw["id"]):
        skipped.append((raw["title"], raw["user"]["name"], genre))
        return None
    match = itunes_match(raw["user"]["name"], raw["title"]) or {}
    return {
        "id": f"t-{raw['id']}",
        "artistId": artist_id,
        "title": raw["title"].strip(),
        "genre": genre,  # one vocabulary, or the taste vector fragments
        "mood": raw.get("mood") or MOODS[genre],
        "artworkUrl": match["artworkUrl100"].replace("100x100", "600x600") if match else art,
        "previewUrl": match.get("previewUrl"),
        "audiusTrackId": raw["id"],
        "durationSec": raw["duration"],
    }


def pick_artists():
    artists, tracks, skipped, seen = [], [], [], set()
    for genre in GENRES:
        trending = audius("/tracks/trending", genre=genre, time="month", limit=100)
        # The first artist of the first two genres gets two tracks (8 artists, 10 tracks).
        found = 0
        for raw in trending:
            if found == ARTISTS_PER_GENRE:
                break
            user = raw["user"]
            plain = unicodedata.normalize("NFKC", user["name"]) == user["name"]
            if not plain or user["id"] in seen or user["follower_count"] > MAX_FOLLOWERS or not usable(raw):
                continue
            want = 2 if found == 0 and genre in GENRES[:2] else 1
            artist_id = f"a-{user['id']}"
            candidates = [raw]
            if want == 2:
                candidates += [t for t in audius(f"/users/{user['id']}/tracks", limit=30) if t["id"] != raw["id"] and usable(t)]
            picked = []
            for c in candidates:
                track = build_track(c, genre, artist_id, skipped)
                if track:
                    picked.append(track)
                if len(picked) == want:
                    break
            if len(picked) < want:
                continue
            seen.add(user["id"])
            found += 1
            tracks += picked
            artists.append({
                "id": artist_id,
                "name": user["name"].strip(),
                "genre": picked[0]["genre"],
                "imageUrl": working_image(user.get("profile_picture")) or picked[0]["artworkUrl"],
                "bio": " ".join((user.get("bio") or "").split())[:200] or f"Independent {genre} artist on Audius.",
                "followers": user["follower_count"],
            })
            print(f"+ {genre}: {user['name']} ({user['follower_count']} followers)")
        if found < ARTISTS_PER_GENRE:
            sys.exit(f"Only {found} usable {genre} artists; raise MAX_FOLLOWERS.")
    return artists, tracks, skipped


def feed_order(artists, tracks):
    """A1's two tracks are cards 1 and 5; everyone else keeps genre variety."""
    a1 = [t for t in tracks if t["artistId"] == artists[0]["id"]]
    rest = [t for t in tracks if t["artistId"] != artists[0]["id"]]
    seen = [t["artistId"] for t in rest]
    ranks = {t["id"]: seen[:i].count(t["artistId"]) for i, t in enumerate(rest)}
    rest.sort(key=lambda t: ranks[t["id"]])
    rest = rest[::2] + rest[1::2]
    return [a1[0], *rest[:3], a1[1], *rest[3:]]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    artists, tracks, skipped = pick_artists()
    for i, artist in enumerate(artists):
        artist["monthlyListeners"] = LISTENERS[i]
        artist["history"] = HISTORY[i]
        artist["backers"] = [{"name": n, "staked": s, "entryListeners": e} for n, s, e in BACKERS]
    tracks = feed_order(artists, tracks)
    a1, a3, a5 = artists[0], artists[2], artists[4]
    seed = {
        "artists": artists,
        "tracks": tracks,
        "friends": [friend(f, artists, tracks) for f in FRIENDS],
        "quests": [
            {"id": "q-react", "title": "React to 3 tracks", "event": "react", "target": 3, "rewardTokens": 50},
            {"id": "q-back", "title": "Back an underground artist", "event": "stakeUnderground", "target": 1, "rewardTokens": 50},
        ],
        "merch": [
            {"id": f"m-{i}", "artistId": a["id"], "title": title, "imageUrl": a["imageUrl"], "priceTokens": price}
            for i, (a, title, price) in enumerate([(a1, "Early Days Tee", 150), (a3, "Sticker Pack", 40), (a5, "Signed Print", 220)], 1)
        ],
        "playlist": {"id": "p-starter", "name": "Starter Mix", "trackIds": [t["id"] for t in tracks[:5]]},
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(seed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    names = {a["id"]: a for a in artists}
    print("\n| # | Title | Artist | Listeners | Genre | iTunes | Playable |")
    print("|---|---|---|---|---|---|---|")
    for i, t in enumerate(tracks, 1):
        a = names[t["artistId"]]
        print(f"| {i} | {t['title']} | {a['name']} | {a['monthlyListeners']:,} | {t['genre']} | {'yes' if t['previewUrl'] else 'no'} | yes |")
    for title, artist, genre in skipped:
        print(f"skipped (stream or art failed): {title} / {artist} / {genre}")
    print(f"\nWrote {OUT}")


if __name__ == "__main__":
    main()
