"""Refresh bounded public procurement snapshots from official sources."""

import argparse
import csv
import html
import io
import json
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

CN = timezone(timedelta(hours=8))
NOW = datetime.now(timezone.utc)
HENAN = "https://zfcg.henan.gov.cn"
HENAN_LISTS = [f"{HENAN}/henan/list2?bz=2&channelCode=0101&gglb=01&gglx=0&pageNo={page}&pageSize=20" for page in (1, 2)]
SAM = "https://sam.gov/api/prod/fileextractservices/v1/api/download/Contract%20Opportunities/datagov/ContractOpportunitiesFullCSV.csv?privacy=Public"
PLACES = json.loads(Path(__file__).with_name("places.json").read_text(encoding="utf-8"))
HENAN_CITIES = {
    "郑州": [113.63, 34.75], "开封": [114.31, 34.80], "洛阳": [112.45, 34.62],
    "平顶山": [113.19, 33.77], "安阳": [114.39, 36.10], "鹤壁": [114.30, 35.75],
    "新乡": [113.93, 35.30], "焦作": [113.24, 35.22], "濮阳": [115.03, 35.76],
    "许昌": [113.85, 34.04], "漯河": [114.02, 33.58], "三门峡": [111.20, 34.77],
    "南阳": [112.53, 32.99], "商丘": [115.66, 34.41], "信阳": [114.09, 32.15],
    "周口": [114.65, 33.62], "驻马店": [114.02, 33.01], "济源": [112.60, 35.07],
    "长葛": [113.82, 34.22], "禹州": [113.49, 34.14], "襄城": [113.49, 33.85],
    "郸城": [115.17, 33.64],
}
EXCLUDED = re.compile(
    r"导弹|武器|军火|弹药|枪支|炸药|核武|无人机|军用|生物战|化学战|"
    r"\b(?:weapons?|munitions?|ammunition|missiles?|torpedoes?|explosives?|firearms?|drones?|bioweapons?)\b",
    re.I,
)
CIVIL = re.compile(
    r"交通|教育|医疗|设备|电力|供电|配电|物业|保洁|环保|水务|办公|家具|采购|维修|建设|改造|食品|服装|材料|软件|服务|"
    r"\b(?:maintenance|construction|repair|electric(?:al|ity)?|transformers?|water|sewer|"
    r"office|furniture|food|clothing|schools?|education|facility|facilities|"
    r"janitorial|roads?|medical|software|housing|supplies|printing|landscaping|plumbing|library)\b",
    re.I,
)


def stamp(value=NOW):
    return value.isoformat(timespec="seconds")


def clean(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", text or "")).split())


def fetch(url, limit, headers=None, timeout=15):
    req = Request(url, headers={"User-Agent": "ShawnWick-Procurement/1.0 (+https://www.shawnwick.com/demand)", **(headers or {})})
    with urlopen(req, timeout=timeout) as resp:
        return resp.read(limit), resp.headers


def include(title, buyer):
    return bool(CIVIL.search(title) and not EXCLUDED.search(f"{title} {buyer}"))


def cn_date(value):
    match = re.search(r"(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})日?\s*(\d{1,2})[:时点](\d{2})", value)
    try:
        return stamp(datetime(*map(int, match.groups()), tzinfo=CN)) if match else None
    except ValueError:
        return None


def cn_detail(body):
    text = clean(body)
    date_pattern = r"(\d{4}[年/-]\d{1,2}[月/-]\d{1,2}日?\s*\d{1,2}[:时点]\d{2}分?)"
    match = re.search(
        r"(?:[四4][、.．]\s*(?:提交)?投标(?:文件)?截止时间(?:、开标时间和地点)?\s*[1１]?[、.．]?\s*时间\s*[:：]?\s*|投标(?:文件)?截止时间\s*[:：]\s*)"
        + date_pattern, text
    )
    if not match:
        match = re.search(r"并于\s*" + date_pattern + r"\s*(?:[（(]北京时间[）)])?\s*前递交投标文件", text)
    amount = re.search(r"预算金额\s*[:：]\s*([\d,]+(?:\.\d+)?)\s*(万元|元)", text)
    buyer = re.search(r"采购人信息.{0,140}?(?:地\s*址)\s*[:：]\s*(.{2,120}?)(?=\s+(?:联系|项目)|$)", text)
    return {"deadline": cn_date(match[1]) if match else None,
            "amount": amount[1] + " " + amount[2] if amount else "", "address": buyer[1] if buyer else ""}


def cn_list(body, url):
    for tag in re.findall(r"<li\b[^>]*>(.*?)</li>", body, re.S | re.I):
        link = re.search(r"<a\b[^>]*href=['\"]([^'\"]+)['\"][^>]*>(.*?)</a>", tag, re.S | re.I)
        agency = re.search(r"发布机构[^<]*<span\b[^>]*>([^<]+)", tag)
        if not link or not agency:
            continue
        href = urljoin(url, html.unescape(link[1]))
        parts = urlsplit(href)
        ref = parse_qs(parts.query).get("infoId", [""])[0]
        if (not ref.isdigit() or parts.path != "/henan/content" or
                parts.scheme != "https" or parts.hostname != "zfcg.henan.gov.cn"):
            continue
        buyer = clean(agency[1])
        title, date = clean(link[2]), cn_date(clean(tag))
        if not date or "公开招标公告" not in title or not include(title, buyer):
            continue
        city = next((name for name in HENAN_CITIES if buyer.startswith(name)), "")
        yield {"id": f"henan-{ref}", "source": "Henan", "kind": "government", "country": "CN",
               "title": title[:360], "buyer": buyer[:180], "url": href, "posted": date, "deadline": None,
               "region": "河南", "city": city, "point": HENAN_CITIES.get(city) or PLACES["CN"]["河南"], "area": "buyer"}


def china(previous):
    seen = {x["id"]: x for x in previous.get("notices", []) if x.get("source") == "Henan"}
    posted, loaded = {}, 0
    for url in HENAN_LISTS:
        try:
            data, _ = fetch(url, 500_000)
            page = data.decode("utf-8", errors="replace")
            if 'class="List2"' not in page:
                raise ValueError("List markup missing")
            posted.update({r["id"]: r for r in cn_list(page, url)})
            loaded += 1
        except (OSError, ValueError) as err:
            print(f"Henan list unavailable: {type(err).__name__}", file=sys.stderr)
    if not posted:
        raise ValueError("No fresh Henan list")
    budget = 10
    for row in sorted(posted.values(), key=lambda x: x["posted"], reverse=True):
        old = seen.get(row["id"], {})
        row.update({key: old[key] for key in ("deadline", "amount", "address", "detailAt") if key in old})
        if budget and not row.get("detailAt"):
            budget -= 1
            try:
                body, _ = fetch(row["url"], 450_000)
                text = body.decode("utf-8", errors="replace")
                fragment = re.search(r'\$\.get\("(/cmsweb\w+/[a-z0-9]+/cgxx/cggg/webinfo/\d{4}/\d{2}/\d+\.htm)"', text)
                if fragment and fragment[1].endswith(row["id"].split("-")[-1] + ".htm"):
                    data, _ = fetch(HENAN + fragment[1], 450_000)
                    text = data.decode("utf-8", errors="replace")
                detail = cn_detail(text)
                if any(detail.values()) or "项目基本情况" in text:
                    row.update(detail, detailAt=stamp())
            except (OSError, ValueError):
                pass
    seen.update(posted)
    recent = [r for r in seen.values() if datetime.fromisoformat(r["posted"]) >= NOW - timedelta(days=21)]
    return sorted(recent, key=lambda x: x["posted"], reverse=True)[:240], None, loaded != len(HENAN_LISTS)


def sam_date(value):
    match = re.match(r"^(\d{4}-\d{2}-\d{2})(?:[ T].+)?$", (value or "").strip())
    if not match:
        return None
    try:
        return datetime.strptime(match[1], "%Y-%m-%d").date().isoformat()
    except ValueError:
        return None


def sam_rows(raw):
    # A range response may end mid-record. Skip that row and retain complete metadata.
    rows = csv.DictReader(io.StringIO(raw.decode("cp1252", errors="replace"), newline=""), strict=True)
    if not rows.fieldnames or not {"NoticeId", "PostedDate", "Title", "Type", "PopState", "ResponseDeadLine"}.issubset(rows.fieldnames):
        raise ValueError("Unexpected SAM extract format")
    try:
        for row in rows:
            ident = row.get("NoticeId") or ""
            if not re.fullmatch("[a-f0-9]{32}", ident) or any(row.get(key) is None for key in rows.fieldnames):
                continue
            title = clean(row["Title"])
            buyer = clean(row.get("Sub-Tier") or row.get("Department/Ind.Agency"))
            if (row["Type"] not in {"Solicitation", "Combined Synopsis/Solicitation"}
                    or (row.get("Active") or "").lower() not in {"yes", "y", "true"}
                    or row.get("PopCountry") not in ("USA", "US", "", None)
                    or re.search(r"defense|air force|navy|army|weapons|nuclear", buyer, re.I)
                    or not include(title, buyer)):
                continue
            posted = sam_date(row["PostedDate"])
            if not posted:
                continue
            state = (row["PopState"] or "").strip()
            yield {"id": f"sam-{ident}", "source": "SAM.gov", "kind": "government", "country": "US",
                   "title": title[:360], "buyer": buyer[:180], "url": f"https://sam.gov/workspace/contract/opp/{ident}/view",
                   "posted": posted, "deadline": sam_date(row["ResponseDeadLine"]),
                   "region": state if state in PLACES["US"] else "", "city": clean(row.get("PopCity"))[:75],
                   "address": clean(row.get("PopStreetAddress"))[:180], "zip": clean(row.get("PopZip"))[:12],
                   "point": PLACES["US"].get(state),
                   "area": "performance"}
    except csv.Error as err:
        if str(err) != "unexpected end of data":
            raise


def census_geocode(notice):
    street = notice.get("address", "")
    house = re.match(r"^(\d+)\s+[A-Za-z]", street)
    code = notice.get("zip", "")[:5]
    state = notice.get("region")
    if not house or not notice.get("city") or state not in PLACES["US"] or not re.fullmatch(r"\d{5}", code):
        return
    query = urlencode({"street": street, "city": notice["city"], "state": state, "zip": code,
                       "benchmark": "Public_AR_Current", "format": "json"})
    url = "https://geocoding.geo.census.gov/geocoder/locations/address?" + query
    try:
        data, _ = fetch(url, 100_000, timeout=4)
        matches = json.loads(data).get("result", {}).get("addressMatches", [])
        if len(matches) != 1:
            return
        match = matches[0]
        parts = match.get("addressComponents", {})
        coordinates = match.get("coordinates", {})
        x, y = coordinates.get("x"), coordinates.get("y")
        # Census matches along an address range. Require the published house number, state and ZIP.
        if (parts.get("state") == state and parts.get("zip") == code and
                (match.get("matchedAddress", "").split(" ") or [""])[0] == house[1] and
                isinstance(x, (int, float)) and isinstance(y, (int, float)) and -180 <= x <= 180 and 0 < y <= 90):
            notice.update(streetPoint=[x, y], locationSource="https://www.census.gov/data/developers/data-sets/Geocoding-services.html")
    except (OSError, ValueError):
        pass


def america(previous):
    size = 6_000_000
    data, headers = fetch(SAM, size, {"Range": f"bytes=0-{size - 1}"})
    fresh = {}
    for row in sam_rows(data):
        fresh.setdefault(row["id"], row)
        if len(fresh) >= 180:
            break
    if not fresh:
        raise ValueError("No matching rows in SAM extract")
    previous_sites = {row["id"]: row for row in previous.get("notices", []) if row.get("streetPoint")}
    pending = []
    for row in fresh.values():
        old = previous_sites.get(row["id"])
        if old and all(old.get(k) == row.get(k) for k in ("city", "region", "zip", "address")):
            row.update(streetPoint=old["streetPoint"], locationSource=old["locationSource"])
        elif row.get("address") and row.get("zip") and len(pending) < 12:
            pending.append(row)
    if pending:
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(census_geocode, pending))
    modified = headers.get("Last-Modified")
    return list(fresh.values()), stamp(parsedate_to_datetime(modified)) if modified else None, False


def refresh(country, path):
    try:
        old = json.loads(path.read_text(encoding="utf-8"))
    except (ValueError, OSError):
        old = {"notices": []}
    try:
        notices, published, partial = (china if country == "CN" else america)(old)
    except (OSError, ValueError, csv.Error) as err:
        print(f"{country} update failed ({type(err).__name__}); retaining the last snapshot", file=sys.stderr)
        return False
    snapshot = {"country": country, "updated": stamp(), "published": published, "partial": partial, "notices": notices}
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    temp.replace(path)
    print(f"{country}: {len(notices)} notices, {sum(bool(x['point']) for x in notices)} regional points, "
          f"{sum(bool(x.get('address')) for x in notices)} published addresses, "
          f"{sum(bool(x.get('streetPoint')) for x in notices)} matched street points")
    return True


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--output", default="lib/demand/seed")
    cli.add_argument("--country", choices=("CN", "US", "all"), default="all")
    args = cli.parse_args()
    directory = Path(args.output)
    directory.mkdir(parents=True, exist_ok=True)
    if not all([refresh(country, directory / f"{country.lower()}.json")
                for country in ("CN", "US") if args.country in (country, "all")]):
        sys.exit(1)
