import csv
import io
import json
import unittest
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory

import collect


class ProcurementTests(unittest.TestCase):
    def test_henan_only_accepts_official_solicitations(self):
        markup = """
        <li><a href="/henan/content?infoId=20&amp;channelCode=H710201">学校家具采购项目-公开招标公告</a>
        <p>发布机构：<span class="Blue">许昌市某学校</span><span>2026-01-12 08:00</span></p></li>
        <li><a href="https://example.org/henan/content?infoId=21">学校家具采购项目-公开招标公告</a>
        <p>发布机构：<span class="Blue">许昌市某学校</span><span>2026-01-12 08:00</span></p></li>
        <li><a href="/henan/content?infoId=22">学校家具采购项目-中标公告</a>
        <p>发布机构：<span class="Blue">许昌市某学校</span><span>2026-01-12 08:00</span></p></li>
        """
        notices = list(collect.cn_list(markup, collect.HENAN_LISTS[0]))
        self.assertEqual([n["id"] for n in notices], ["henan-20"])
        self.assertEqual(notices[0]["point"], collect.HENAN_CITIES["许昌"])

    def test_henan_explicit_deadline_and_buyer_address(self):
        body = ("<p>并于 <b>2027年01月11日08时30分</b>（北京时间）前递交投标文件。</p>"
                "<p>预算金额：1,771,200.00元</p><p>采购人信息 名称：某学校 地址：某市前进路88号 联系人：某老师</p>")
        self.assertEqual(collect.cn_detail(body), {"deadline": "2027-01-11T08:30:00+08:00",
                         "amount": "1,771,200.00 元", "address": "某市前进路88号"})
        self.assertIsNone(collect.cn_detail("<p>开标时间：2027年01月11日08时30分</p>")["deadline"])

    def test_sam_multiline_extract_and_truncated_tail(self):
        stream = io.StringIO()
        rows = csv.writer(stream)
        rows.writerow(["NoticeId", "PostedDate", "Title", "Type", "PopState", "ResponseDeadLine",
                       "Active", "PopCountry", "Sub-Tier", "Description"])
        rows.writerow(["a" * 32, "2026-01-01 10:30:00", "School, furniture", "Solicitation", "AZ",
                       "2026-03-01 14:00:00 EST", "Yes", "USA", "CIVIL AGENCY", "Part 1\nPart 2"])
        rows.writerow(["b" * 32, "2026-01-01 10:30:00", "Office furniture", "Award Notice", "AZ",
                       "2026-03-01", "Yes", "USA", "CIVIL AGENCY", "Award"])
        results = list(collect.sam_rows((stream.getvalue() + '"unclosed').encode("ascii")))
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]["deadline"], "2026-03-01")
        self.assertEqual(results[0]["point"], collect.PLACES["US"]["AZ"])

    def test_source_failure_keeps_last_snapshot(self):
        with TemporaryDirectory() as directory:
            path = Path(directory, "us.json")
            path.write_bytes(b'{"notices":[]}')
            with patch.object(collect, "america", side_effect=OSError("offline")):
                self.assertFalse(collect.refresh("US", path))
                self.assertEqual(path.read_bytes(), b'{"notices":[]}')

    def test_only_a_unique_matching_public_address_gets_a_pin(self):
        row = {"address": "100 Main Street", "city": "Example", "region": "AZ", "zip": "85001"}
        match = {"addressComponents": {"state": "AZ", "zip": "85001"},
                 "matchedAddress": "100 MAIN ST, EXAMPLE, AZ, 85001",
                 "coordinates": {"x": -112.0, "y": 33.0}}
        def payload(matches):
            return json.dumps({"result": {"addressMatches": matches}}).encode("utf-8"), {}
        with patch.object(collect, "fetch", return_value=payload([match, match])):
            collect.census_geocode(row)
            self.assertNotIn("streetPoint", row)
        with patch.object(collect, "fetch", return_value=payload([dict(match, matchedAddress="101 MAIN ST")])):
            collect.census_geocode(row)
            self.assertNotIn("streetPoint", row)
        with patch.object(collect, "fetch", return_value=payload([match])):
            collect.census_geocode(row)
            self.assertEqual(row["streetPoint"], [-112.0, 33.0])


if __name__ == "__main__":
    unittest.main()
