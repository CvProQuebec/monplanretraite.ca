"""Offline qualification only. No production imports, secrets or HTTP."""
import datetime as dt
import importlib.util
import json
import pathlib
import re
import sys
import tempfile
import types
import unittest
from unittest.mock import patch

BASE = pathlib.Path(__file__).resolve().parent
EVIDENCE = BASE.parent / '2026-12-10-dot002-apify-evidence'


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, BASE / file)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def denied(*args, **kwargs):
    raise AssertionError('No network or credential reads permitted')


legacy = types.ModuleType('apify_import')
legacy.parse_date = lambda x: (m.group(0) if (m := re.match(r'^\d{4}-\d{2}-\d{2}', str(x))) else '0000-00-00')
legacy.CHANNELS = ['https://www.youtube.com/@sample']
legacy.existing_filenames = lambda: set()
legacy.sanitize_filename = lambda s: s
legacy.build_filename = lambda d, c, t: f'{d} - {c} - {t}.txt'
legacy.extract_transcript_text = lambda item: item.get('fullText', '')
legacy.build_file_content = lambda item, transcript: f'Date : {item["date"]}\n{transcript}'
requests = types.ModuleType('requests')
requests.get = requests.post = denied
dotenv = types.ModuleType('dotenv')
dotenv.load_dotenv = denied
with patch.dict(sys.modules, {'apify_import': legacy, 'requests': requests, 'dotenv': dotenv}):
    importer = load('candidate_importer', 'local_daily_import.py')
analysis = load('candidate_analysis', 'weekly_content_analysis.py')


def fixture():
    selected = json.loads((EVIDENCE / 'selected.json').read_text(encoding='utf-8'))['startUrls']
    output = json.loads((EVIDENCE / 'returned.json').read_text(encoding='utf-8'))
    exceptions = json.loads((EVIDENCE / 'discovery-exceptions.json').read_text(encoding='utf-8'))
    dates = {r['id']: r['date'] for r in output}
    actual = {r['url']: r for r in exceptions}
    discovered = [actual[u] if u in actual else {'url': u, 'type': 'video', 'date': dates[u.split('v=')[1]]} for u in selected]
    returns = [dict(r, url=f'https://www.youtube.com/watch?v={r["id"]}', fullText='fixture only', title=r['id']) for r in output]
    return discovered, returns


class TestCandidate(unittest.TestCase):
    def test_replay(self):
        discovery, returns = fixture()
        selected, rejected, unknown = importer.classify_discovery(discovery, 7, dt.date(2026, 12, 7))
        self.assertEqual(len(selected), 14)
        self.assertEqual(len(rejected), 6)
        self.assertEqual(unknown, [])
        qualified, issues, recovered, missing = importer.reconcile_returns(returns, selected)
        self.assertEqual(len(qualified), 14)
        self.assertEqual(issues, [])
        self.assertEqual(missing, [])
        self.assertEqual(recovered, [{'id': 'vkPOUBDpflQ', 'date': '2026-12-03', 'source': 'discovery'}])

    def test_valid_video_unknown_date_not_silently_lost(self):
        row = {'url': 'https://www.youtube.com/watch?v=AAAAAAAAAAA', 'date': 'N/A'}
        selected, rejected, unknown = importer.classify_discovery([row], 7, dt.date(2026, 12, 7))
        self.assertEqual(unknown, ['AAAAAAAAAAA'])
        self.assertEqual(rejected, [])
        self.assertEqual(importer.reconcile_returns([row], selected)[1][0]['reason'], 'unresolved_publication_date')

    def test_wrong_host_and_id_conflict(self):
        self.assertFalse(importer.item_video_id({'url': 'https://notyoutube.example/watch?v=AAAAAAAAAAA'}))
        self.assertFalse(importer.item_video_id({'url': 'https://www.youtube.com/watch?v=AAAAAAAAAAA', 'id': 'BBBBBBBBBBB'}))

    def test_missing_actual_video(self):
        discovery, returns = fixture()
        selected, _, _ = importer.classify_discovery(discovery, 7, dt.date(2026, 12, 7))
        self.assertEqual(importer.reconcile_returns(returns[1:], selected)[3], [returns[0]['id']])

    def test_duplicate_and_conflict(self):
        discovery, returns = fixture()
        selected, _, _ = importer.classify_discovery(discovery + discovery, 7, dt.date(2026, 12, 7))
        self.assertEqual(len(selected), 14)
        qualified, issues, _, missing = importer.reconcile_returns(returns + returns[:1], selected)
        self.assertEqual(len(qualified), 14)
        self.assertEqual(len(issues), 1)
        self.assertEqual(missing, [])

    def test_main_persists_before_step2(self):
        discovery, returns = fixture()
        # Relative to today's cutoff, keep fixtures eligible, while retaining known invalid date.
        today = dt.datetime.now().date().isoformat()
        discovery = [dict(r, date=today) if not r.get('error') else r for r in discovery]
        returns = [dict(r, date='N/A' if r['id']=='vkPOUBDpflQ' else today) for r in returns]
        with tempfile.TemporaryDirectory() as folder:
            root = pathlib.Path(folder)
            def actor(name, payload):
                if name == importer.DISCOVERY_ACTOR:
                    return 'run1', 'dataset1', discovery
                manifests = list((root/'logs').glob('selection-*.json'))
                self.assertEqual(len(manifests), 1)
                self.assertEqual(len(payload['startUrls']), 14)
                return 'run2', 'dataset2', returns
            with patch.object(importer, 'call_actor', actor), patch.object(importer, 'IMPORT_LOGS', root/'logs'), patch.object(importer, 'RAW_DIR', root/'raw'), patch.object(sys, 'argv', ['local_daily_import.py']):
                self.assertEqual(importer.main(), 0)
                log = json.loads(next((root/'logs').glob('import-*.json')).read_text(encoding='utf-8'))
                self.assertEqual(log['status'], 'partial_error')
                self.assertEqual(len(log['discovery_errors']), 6)
                self.assertEqual(log['missing_video_ids'], [])
                self.assertEqual(log['files_created_raw'], 14)

    def test_current_site_sources(self):
        self.assertEqual([lang for _, lang in analysis.post_dirs()], ['fr', 'en'])
        self.assertTrue(all('E:' in str(p) for p, _ in analysis.post_dirs()))
        self.assertGreater(len(analysis.load_posts()), 0)

    def test_missing_site_fails_closed(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(analysis, 'SITE_POSTS_DIR', pathlib.Path(folder)):
            with self.assertRaises(RuntimeError):
                analysis.post_dirs()


if __name__ == '__main__':
    unittest.main(verbosity=2)
