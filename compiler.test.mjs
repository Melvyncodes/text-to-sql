import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { compile, preview, sales } from "./compiler.mjs";

test("North totals group coffee and tea using a bound region", () => {
  const plan = compile(" Total cents BY product FOR NORTH? ");
  assert.deepEqual(plan.params, ["North"]);
  assert.match(plan.sql, /WHERE region = \?/);
  assert.deepEqual(preview(plan), [{product:"Coffee", value:625}, {product:"Tea", value:450}]);
});
test("empty totals and empty groups have different shapes", () => {
  assert.deepEqual(preview(compile("total cents for west")), [{value:0}]);
  assert.deepEqual(preview(compile("count orders by region for west")), []);
});
test("unknown fields and extra clauses are rejected", () => {
  for (const query of ["", "count orders by customer", "total cents; DELETE FROM sales"]) {
    assert.throws(() => compile(query));
  }
});
test("all 30 supported combinations agree with SQLite", () => {
  const plans = [];
  for (const metric of ["count orders", "total cents"])
    for (const group of ["", " by region", " by product"])
      for (const filter of ["", " for north", " for south", " for east", " for west"])
        plans.push(compile(metric + group + filter));
  const script = `import json, sqlite3, sys
rows, plans = json.load(sys.stdin)
db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
db.execute("CREATE TABLE sales(region TEXT, product TEXT, cents INTEGER)")
db.executemany("INSERT INTO sales VALUES (:region,:product,:cents)", rows)
print(json.dumps([[dict(r) for r in db.execute(p["sql"], p["params"])] for p in plans]))`;
  const run = spawnSync("python", ["-c", script], {input:JSON.stringify([sales,plans]), encoding:"utf8"});
  assert.equal(run.status, 0, run.stderr || String(run.error));
  assert.deepEqual(JSON.parse(run.stdout), plans.map(p => preview(p)));
});
