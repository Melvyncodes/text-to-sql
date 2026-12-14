// The accepted grammar and the SQL identifiers are fixed. Values travel separately.
export const sales = [
  { region: "North", product: "Tea", cents: 450 },
  { region: "South", product: "Tea", cents: 300 },
  { region: "North", product: "Coffee", cents: 625 },
  { region: "East", product: "Coffee", cents: 500 },
];

export function compile(question) {
  const match = /^(count orders|total cents)(?: by (region|product))?(?: for (north|south|east|west))?$/i.exec(
    question.trim().replace(/\?$/, "").trim().replace(/\s+/g, " ")
  );
  if (!match) throw new Error("Try “count orders” or “total cents”, optionally followed by “by region/product” and “for North/South/East/West”.");
  const count = match[1].toLowerCase() === "count orders";
  const group = match[2]?.toLowerCase();
  const region = match[3]?.toLowerCase();
  const params = region ? [region[0].toUpperCase() + region.slice(1)] : [];
  const aggregate = count ? "COUNT(*)" : "COALESCE(SUM(cents), 0)";
  const sql = "SELECT " + (group ? group + ", " : "") + aggregate + " AS value FROM sales"
    + (region ? " WHERE region = ?" : "")
    + (group ? " GROUP BY " + group + " ORDER BY " + group : "") + ";";
  return { count, group, params, sql };
}

export function preview(plan, rows = sales) {
  const totals = new Map(plan.group ? [] : [["All", 0]]);
  for (const row of rows) {
    if (plan.params.length && row.region !== plan.params[0]) continue;
    const key = plan.group ? row[plan.group] : "All";
    totals.set(key, (totals.get(key) ?? 0) + (plan.count ? 1 : row.cents));
  }
  return [...totals.keys()].sort().map(key => plan.group
    ? { [plan.group]: key, value: totals.get(key) } : { value: totals.get(key) });
}
