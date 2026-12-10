import importlib.util
import json
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[3]
spec = importlib.util.spec_from_file_location("scope", ROOT / ".github/scripts/ftvg_scope.py")
scope = importlib.util.module_from_spec(spec)
spec.loader.exec_module(scope)
REPO = "dwijayuda/frt"
REF = "refs/heads/ftvg/test"

class Registry(unittest.TestCase):
    def test_registry(self):
        r = json.loads((ROOT / "projects/ftvg/registry.json").read_text())
        self.assertEqual([s["id"] for s in r["stages"]], ["VG"+str(i) for i in range(9)])
        self.assertEqual([s["id"] for s in r["gates"]], ["G"+str(i) for i in range(5)])
        self.assertTrue(all(s["status"] == "pending" for s in r["gates"]))
        self.assertEqual(len({c["id"] for c in r["claims"]}), 10)
        self.assertTrue(all(c["status"] == "candidate" for c in r["claims"]))
        self.assertFalse(r["paid_generation_authorized"])
        self.assertFalse(r["empirical_benefit_established"])

    def test_required_documents(self):
        for f in ["README.md","RESEARCH.md","DESIGN.md","ROADMAP.md","CI.md","PROGRESS.md"]:
            self.assertGreater((ROOT/"projects/ftvg"/f).stat().st_size, 100)

class Routing(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        old = os.getcwd()
        os.chdir(self.tmp.name)
        self.addCleanup(os.chdir, old)
        self.g("init", "-q")
        self.g("config", "user.email", "fixture@example.invalid")
        self.g("config", "user.name", "Fixture")
        self.base = self.commit("shared.txt", "base")
        self.head = self.commit("projects/ftvg/one.txt", "isolated")
    def g(self, *args):
        return subprocess.check_output(["git",*args], stderr=subprocess.DEVNULL).decode().strip()
    def commit(self, p, v):
        f = Path(p)
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(v)
        self.g("add","-A")
        self.g("commit","-qm",v)
        return self.g("rev-parse","HEAD")
    def push(self, before=None, after=None, ref=REF, forced=False):
        a = after or self.g("rev-parse","HEAD")
        return scope.classify("push",{"before":before or self.base,"after":a,"ref":ref,"forced":forced},ref,a,REPO)
    def test_isolated(self):
        self.assertEqual(self.push(), "ftvg-only")
    def test_mixed(self):
        self.commit("shared.txt","change")
        self.assertEqual(self.push(),"full")
    def test_rename_outside(self):
        self.g("mv","projects/ftvg/one.txt","outside.txt")
        self.g("commit","-qm","rename")
        self.assertEqual(self.push(self.head),"full")
    def test_rename_inside(self):
        self.g("mv","projects/ftvg/one.txt","projects/ftvg/two.txt")
        self.g("commit","-qm","rename")
        self.assertEqual(self.push(self.head),"ftvg-only")
    def test_workflow(self):
        self.commit(".github/workflows/ci.yml","change")
        self.assertEqual(self.push(),"full")
    def test_empty(self):
        self.assertEqual(self.push(self.head),"full")
    def test_other_branch(self):
        self.assertEqual(self.push(ref="refs/heads/main"),"full")
    def test_force(self):
        self.assertEqual(self.push(forced=True),"full")
    def test_zero_before(self):
        with self.assertRaises(ValueError):
            self.push("0"*40)
    def test_checkout_mismatch(self):
        self.assertEqual(self.push(after=self.base),"full")
    def test_manual(self):
        self.assertEqual(scope.classify("workflow_dispatch",{},REF,self.head,REPO),"full")
    def test_nonancestor(self):
        self.g("checkout","-qb","other",self.base)
        other = self.commit("projects/ftvg/other","other")
        self.g("checkout","--detach",self.head)
        self.assertEqual(self.push(other),"full")
    def pr(self, mixed=False, base_ref="ftvg/base", repo=REPO):
        if mixed:
            self.head = self.commit("shared.txt","mixed")
        self.g("checkout","-qb","target",self.base)
        b=self.commit("projects/ftvg/base.txt","target")
        self.g("merge","--no-ff","--no-edit",self.head)
        merge=self.g("rev-parse","HEAD")
        p={"pull_request":{"head":{"sha":self.head,"ref":"ftvg/head","repo":{"full_name":repo}},
                           "base":{"sha":b,"ref":base_ref,"repo":{"full_name":REPO}}}}
        return scope.classify("pull_request",p,"refs/pull/1/merge",merge,REPO)
    def test_stacked_pr(self):
        self.assertEqual(self.pr(),"ftvg-only")
    def test_main_pr(self):
        self.assertEqual(self.pr(base_ref="main"),"full")
    def test_fork_pr(self):
        self.assertEqual(self.pr(repo="fork/frt"),"full")
    def test_mixed_pr(self):
        self.assertEqual(self.pr(mixed=True),"full")
    def test_scope_prefix(self):
        for p in (b"projects/ftvg-other/a", b"projects/ftvg", b".github/scripts/ftvg_scope.py"):
            self.assertFalse(scope.project_only([p]))
    def test_missing_history(self):
        with self.assertRaises(subprocess.SubprocessError):
            scope.paths("a"*40,self.head)
    def test_ambiguous_mergebase(self):
        with patch.object(scope,"git",return_value=(self.head+"\n"+self.base+"\n").encode()):
            p={"pull_request":{"head":{"sha":self.head,"ref":"ftvg/head","repo":{"full_name":REPO}},
                 "base":{"sha":self.base,"ref":"ftvg/base","repo":{"full_name":REPO}}}}
            self.assertEqual(scope.classify("pull_request",p,REF,self.head,REPO),"full")

if __name__ == "__main__":
    unittest.main()
