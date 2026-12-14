import { compile, preview } from "./compiler.mjs";
const form = document.querySelector("form");
const output = document.querySelector("output");
function show() {
  try {
    const plan = compile(form.elements.question.value);
    const rows = preview(plan);
    output.textContent = [plan.sql, "Parameters: " + JSON.stringify(plan.params),
      rows.length ? JSON.stringify(rows, null, 2) : "No matching groups."].join("\n\n");
  } catch (error) {
    output.textContent = error.message;
  }
}
form.addEventListener("submit", event => { event.preventDefault(); show(); });
show();
