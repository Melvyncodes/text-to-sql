# Counter Query

Translate a sales question into SQL and preview the result on four sample orders.

The compiler accepts two metrics, three grouping choices (including no grouping), and five region choices (including no filter). SQL placeholders keep filter values separate from the query. The page calculates the preview in JavaScript on four fictional orders in compiler.mjs. The tests execute every supported combination against an in-memory SQLite database using Python and compare it with the browser model. Money is stored as integer cents. Try `total cents by product for North` for Coffee 625 and Tea 450. Unrecognized input displays grammar help. No account, network API or free-form language model is involved.

## Run locally

From the repository folder, run `python -m http.server 8000 --bind 127.0.0.1` and open http://localhost:8000/. The same relative assets work under a GitHub Pages repository path.

## Test

Run `node --test` with Node 22 or later and Python 3 available as `python`. The four tests cover SQL generation, missing matches, unsupported input, and parity with SQLite.

## Design reference

[Datasette's SQL query workflow](https://docs.datasette.io/en/stable/sql_queries.html) informed the separation of SQL, parameters and results. The workbench adds the small sales schema and example questions.
