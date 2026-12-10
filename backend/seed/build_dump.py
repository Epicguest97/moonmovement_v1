#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Builds a fresh dump.sql for MoonMovement.

It keeps the schema of an existing pg_dump (tables, sequences, indexes, FKs and
_prisma_migrations rows) and replaces every table's data with the seed content
in content.py and posts.py.

  python3 build_dump.py <existing_dump.sql> <output.sql> [seed-data.sql]
"""
import json
import random
import re
import sys
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from content import IMG, USERS, LURKER_NAMES, COMMUNITIES, STARTUPS, NEWS, EVENTS  # noqa: E402
from posts import POSTS  # noqa: E402

random.seed(42)
NOW = datetime.utcnow().replace(microsecond=0)
# bcrypt hash of the shared demo password: Moonmovement@2026
DEMO_HASH = "$2a$10$5M0gxAMojbCkZYLfnLEl3u9zVO34sMYwHj1rOjOETVahOy8cQ9UK6"
MOD_PERMS = json.dumps({"managePosts": True, "manageUsers": True, "manageSettings": True}, separators=(",", ":"))


def ts(dt):
    return dt.strftime("%Y-%m-%d %H:%M:%S.") + f"{dt.microsecond // 1000:03d}"


def ago(hours=0, minutes=0, days=0):
    return NOW - timedelta(hours=hours, minutes=minutes, days=days)


def cell(v):
    if v is None:
        return r"\N"
    if isinstance(v, bool):
        return "t" if v else "f"
    if isinstance(v, datetime):
        return ts(v)
    s = str(v)
    return s.replace("\\", "\\\\").replace("\t", "\\t").replace("\n", "\\n").replace("\r", "\\r")


rows = {}  # table -> list of tuples (column order matches the dump's COPY header)


def add(table, *values):
    rows.setdefault(table, []).append(values)
    return len(rows[table])  # 1-based id


# ── users ─────────────────────────────────────────────────────────────────
user_id = {}
for i, (uname, display, city, bio, banner) in enumerate(USERS):
    created = ago(days=420 - i * 6) if uname != "moonmovement" else ago(days=520)
    uid = len(rows.get("User", [])) + 1
    add("User", uid, uname, f"{uname}@example.com", DEMO_HASH, created, None, False,
        ago(hours=random.randint(1, 72)), IMG[banner] if banner else None, bio, city, None, display)
    user_id[uname] = uid

FIRST = ["Aarav", "Diya", "Vihaan", "Anika", "Reyansh", "Myra", "Kabir", "Saanvi", "Ayaan", "Kiara",
         "Dhruv", "Aadhya", "Ishaan", "Navya", "Atharv", "Riya", "Advait", "Mira", "Yuvraj", "Avni"]
LAST = ["Sharma", "Reddy", "Nair", "Patel", "Das", "Singh", "Iyer", "Joshi", "Ghosh", "Kulkarni",
        "Menon", "Chauhan", "Banerjee", "Pillai", "Saxena"]
CITIES = ["Nashik", "Mysuru", "Ajmer", "Warangal", "Durgapur", "Thrissur", "Gwalior", "Salem",
          "Jammu", "Cuttack", "Bareilly", "Tirupati", "Siliguri", "Udaipur", "Erode"]
lurkers = [(u, d, c) for (u, d, c) in LURKER_NAMES]
seen = {u for u, *_ in USERS} | {u for u, *_ in lurkers}
while len(lurkers) < 110:
    f, l = random.choice(FIRST), random.choice(LAST)
    uname = f"{f.lower()}_{l.lower()[:3]}{random.randint(2, 99)}"
    if uname in seen:
        continue
    seen.add(uname)
    lurkers.append((uname, f"{f} {l}", random.choice(CITIES)))

for uname, display, city in lurkers:
    uid = len(rows["User"]) + 1
    add("User", uid, uname, f"{uname}@example.com", DEMO_HASH, ago(days=random.randint(10, 300)), None,
        False, ago(hours=random.randint(1, 400)), None, None, city, None, display)
    user_id[uname] = uid

ALL_UIDS = list(user_id.values())
TEAM = user_id["moonmovement"]

# ── communities, members, moderators ──────────────────────────────────────
members = {}  # community -> set(uid)
for name, desc, banner, icon, mods in COMMUNITIES:
    members[name] = {TEAM, *(user_id[m] for m in mods)}
for p in POSTS:
    members[p["community"]].add(user_id[p["author"]])
for uid in ALL_UIDS:
    for c in random.sample(list(members), random.randint(1, 4)):
        members[c].add(uid)

community_created = {}
for i, (name, desc, banner, icon, mods) in enumerate(COMMUNITIES):
    created = ago(days=480 - i * 9)
    community_created[name] = created
    add("Community", i + 1, name, desc, len(members[name]), random.randint(3, 18),
        IMG[banner], IMG[icon], created, ago(days=random.randint(1, 30)))

cm_id = 0
for ci, (name, *_rest) in enumerate(COMMUNITIES):
    for uid in sorted(members[name]):
        cm_id += 1
        joined = max(community_created[name], rows["User"][uid - 1][4]) + timedelta(hours=random.randint(1, 900))
        add("CommunityMember", cm_id, uid, ci + 1, min(joined, ago(hours=2)))

for name, desc, banner, icon, mods in COMMUNITIES:
    for m in ["moonmovement", *mods]:
        add("SubredditModerator", len(rows.get("SubredditModerator", [])) + 1, name, user_id[m], MOD_PERMS,
            community_created[name] + timedelta(hours=1), TEAM, True)

# ── posts, polls, comments, votes ─────────────────────────────────────────
post_id = 0
comment_id = 0
for p in POSTS:
    post_id += 1
    author = user_id[p["author"]]
    created = ago(hours=p["hours"], minutes=random.randint(0, 50))
    add("Post", post_id, p["title"], p["content"], author, p["community"],
        IMG[p["image"]] if p.get("image") else None, p.get("link"), created, p.get("tags"),
        False, None, None, None, None)
    add("UserActivity", len(rows.get("UserActivity", [])) + 1, author, "post_created",
        f'Created post "{p["title"][:60]}"', 10, json.dumps({"postId": post_id}), created)

    # votes: net score = up - down, from distinct users
    score = p.get("score", 0)
    down = score // 12
    voters = random.sample([u for u in ALL_UIDS if u != author], min(len(ALL_UIDS) - 1, score + 2 * down))
    for j, uid in enumerate(voters[: score + 2 * down]):
        vt = 1 if j < score + down else -1
        when = created + (NOW - created) * random.random()
        add("Vote", len(rows.get("Vote", [])) + 1, vt, uid, post_id, when)

    # poll
    if p.get("poll"):
        question, options, expires_days = p["poll"]
        poll_id = len(rows.get("Poll", [])) + 1
        add("Poll", poll_id, post_id, question, created + timedelta(days=expires_days), created)
        voters = [u for u in ALL_UIDS if u != author]
        random.shuffle(voters)
        total = sum(v for _, v in options)
        scale = min(1.0, (len(voters) - 5) / total)
        cursor = 0
        for text, votes in options:
            opt_id = len(rows.get("PollOption", [])) + 1
            add("PollOption", opt_id, poll_id, text)
            for uid in voters[cursor: cursor + round(votes * scale)]:
                add("PollVote", len(rows.get("PollVote", [])) + 1, uid, poll_id, opt_id,
                    created + (NOW - created) * random.random())
            cursor += round(votes * scale)

    # threaded comments
    def place(c, parent, after):
        global comment_id
        c_author, text, replies = c
        comment_id += 1
        my_id = comment_id
        gap = max(1, int((NOW - after).total_seconds() // 60 // 6))
        when = min(after + timedelta(minutes=random.randint(3, max(4, min(gap, 600)))), NOW - timedelta(minutes=1))
        add("Comment", my_id, text, post_id, user_id[c_author], parent, when, False, None, None, None)
        add("UserActivity", len(rows["UserActivity"]) + 1, user_id[c_author], "comment_created",
            "Commented on a post", 2, json.dumps({"postId": post_id, "commentId": my_id}), when)
        for r in replies:
            place(r, my_id, when)

    for c in p.get("comments", []):
        place(c, None, created)

# ── startups, news, events ────────────────────────────────────────────────
for i, (name, sector, val, val_n, city, year, desc, unicorn) in enumerate(STARTUPS):
    add("Startup", i + 1, name, sector, val, val_n, city, year, None, desc, unicorn, ago(days=60))

for i, (title, summary, body, category, image, hours) in enumerate(NEWS):
    published = ago(hours=hours)
    add("News", i + 1, title, summary, body, "MoonMovement Desk", f"/news/{i + 1}", IMG[image],
        category, published, published)

for i, (title, desc, loc, days, time, cap, image, category, organizer) in enumerate(EVENTS):
    hh, mm = map(int, time.split(":"))
    date = (NOW + timedelta(days=days)).replace(hour=0, minute=0, second=0)
    created = ago(days=max(5, -days + 20))
    add("Event", i + 1, title, desc, loc, date, time, cap, IMG[image], category,
        user_id[organizer], True, created, created)
    for uid in random.sample(ALL_UIDS, min(cap - 2, random.randint(8, 34))):
        add("EventRegistration", len(rows.get("EventRegistration", [])) + 1, i + 1, uid,
            "registered", created + (min(NOW, created + timedelta(days=20)) - created) * random.random())

# ── chat ──────────────────────────────────────────────────────────────────
CHATS = [
    (None, ["ananya_builds", "manish_logistics"], [
        ("manish_logistics", "Saw your AMA. Want to grab chai this week? Would love to compare notes on senior hiring."),
        ("ananya_builds", "Yes! Thursday evening near Vijay Nagar?"),
        ("manish_logistics", "Works. I'll bring our hiring funnel numbers."),
    ]),
    (None, ["arjun_vc", "meera_agri"], [
        ("arjun_vc", "Congrats on closing the round. Would you be open to a call next month about your seed plans?"),
        ("meera_agri", "Thank you! Happy to. I'm aiming to start conversations once we hit 10 FPOs."),
        ("arjun_vc", "Sounds right. Ping me when you're there."),
    ]),
    (None, ["harsh_dev", "tanvi_pm"], [
        ("tanvi_pm", "Hi Harsh, I'm the textile credit person from the co-founder thread."),
        ("harsh_dev", "Hi Tanvi! Do you have customers you've spoken to already?"),
        ("tanvi_pm", "14 weavers in Surat and 2 traders who said they'd pilot. Sharing my notes doc now."),
        ("harsh_dev", "That's more than most. Let's do a call Saturday?"),
    ]),
    (None, ["aditya_deeptech", "abhishek_iitm"], [
        ("abhishek_iitm", "Hi! You mentioned a fab partner in Peenya that does small batches?"),
        ("aditya_deeptech", "Yes, sending you their contact. Mention MoonMovement and they'll know."),
        ("abhishek_iitm", "Thank you so much!"),
    ]),
    ("Indore founders", ["ananya_builds", "manish_logistics", "yash_jaipur", "priya_hires"], [
        ("ananya_builds", "Made a small group for central India founders + Priya for hiring questions."),
        ("priya_hires", "Happy to help. Post roles here and I'll share them around."),
        ("yash_jaipur", "Jaipur counts as central-ish, right?"),
        ("manish_logistics", "Honorary member."),
    ]),
]
for i, (name, people, msgs) in enumerate(CHATS):
    room = i + 1
    start = ago(days=random.randint(2, 20))
    uids = [user_id[p] for p in people]
    last = start
    for k, (sender, text) in enumerate(msgs):
        last = start + timedelta(minutes=7 * k + random.randint(1, 6))
        receiver = None if name else next(u for u in uids if u != user_id[sender])
        add("Message", len(rows.get("Message", [])) + 1, text, room, user_id[sender], receiver, True,
            "text", None, last, last)
    add("ChatRoom", room, name, bool(name), start, last)
    for uid in uids:
        add("ChatRoomUser", len(rows.get("ChatRoomUser", [])) + 1, room, uid, start, last)

for a, b in [("ananya_builds", "manish_logistics"), ("arjun_vc", "meera_agri"), ("harsh_dev", "tanvi_pm"),
             ("aditya_deeptech", "abhishek_iitm"), ("ritu_angel", "ishita_student"), ("rohitk", "sneha_design")]:
    add("Friendship", len(rows.get("Friendship", [])) + 1, user_id[a], user_id[b], "accepted", ago(days=random.randint(3, 40)))

for cm in rows["CommunityMember"]:
    if random.random() < 0.25:
        add("UserActivity", len(rows["UserActivity"]) + 1, cm[1], "community_joined",
            "Joined a community", 1, json.dumps({"communityId": cm[2]}), cm[3])

# ── write ─────────────────────────────────────────────────────────────────
src = Path(sys.argv[1]).read_text(encoding="utf-8")
out_lines, in_copy, table = [], False, None
copy_re = re.compile(r'^COPY public\.("?)([\w]+)\1 \(')
for line in src.splitlines():
    if in_copy:
        if line == r"\.":
            if table != "_prisma_migrations":
                for r in rows.get(table, []):
                    out_lines.append("\t".join(cell(v) for v in r))
            out_lines.append(line)
            in_copy = False
        elif table == "_prisma_migrations":
            out_lines.append(line)
        continue
    m = copy_re.match(line)
    if m:
        in_copy, table = True, m.group(2)
        out_lines.append(line)
        continue
    sm = re.match(r"^SELECT pg_catalog\.setval\('public\.\"(\w+)_id_seq\"', \d+, (true|false)\);$", line)
    if sm:
        n = len(rows.get(sm.group(1), []))
        line = f"SELECT pg_catalog.setval('public.\"{sm.group(1)}_id_seq\"', {max(n, 1)}, {'true' if n else 'false'});"
    out_lines.append(line)

header = (
    "--\n-- MoonMovement seed data, generated by backend/seed/build_dump.py\n"
    f"-- Generated at {NOW.isoformat()}Z. All people and companies are fictional except the\n"
    "-- Startup table (real Indian startups, approximate valuations).\n"
    "-- Every seeded account uses the password: Moonmovement@2026\n--\n\n"
)
Path(sys.argv[2]).write_text(header + "\n".join(out_lines) + "\n", encoding="utf-8")

# ── optional data-only file: plain INSERTs for a schema created by Prisma ──
# Use this when the schema comes from `prisma migrate reset` / `migrate deploy`
# (keeps Prisma's own migration history) and psql isn't available:
#   npx prisma db execute --file seed-data.sql --schema prisma/schema.prisma
if len(sys.argv) > 3:
    headers = {}
    for line in src.splitlines():
        m = copy_re.match(line)
        if m:
            headers[m.group(2)] = line[line.index("(") + 1: line.rindex(")")]

    def lit(v):
        if v is None:
            return "NULL"
        if isinstance(v, bool):
            return "true" if v else "false"
        if isinstance(v, (int, float)):
            return repr(v)
        if isinstance(v, datetime):
            return f"'{ts(v)}'"
        return "'" + str(v).replace("'", "''") + "'"

    ORDER = ["User", "Community", "CommunityMember", "SubredditModerator", "Post", "Poll", "PollOption",
             "PollVote", "Comment", "Vote", "UserActivity", "Startup", "News", "Event", "EventRegistration",
             "ChatRoom", "ChatRoomUser", "Message", "Friendship"]
    assert set(ORDER) == set(rows), set(rows) ^ set(ORDER)
    out = [header.replace("--\n\n", "-- Data only: load into an empty schema created by Prisma migrations.\n--\n\n"),
           "BEGIN;"]
    for t in ORDER:
        cols = headers[t]
        for i in range(0, len(rows[t]), 200):
            chunk = rows[t][i:i + 200]
            vals = ",\n".join("(" + ", ".join(lit(v) for v in r) + ")" for r in chunk)
            out.append(f'INSERT INTO public."{t}" ({cols}) VALUES\n{vals};')
    for t in ORDER:
        out.append(f"SELECT setval(pg_get_serial_sequence('public.\"{t}\"', 'id'), (SELECT max(id) FROM public.\"{t}\"));")
    out.append("COMMIT;")
    Path(sys.argv[3]).write_text("\n".join(out) + "\n", encoding="utf-8")

print("Rows per table:")
for t in sorted(rows):
    print(f"  {t:20s} {len(rows[t])}")
