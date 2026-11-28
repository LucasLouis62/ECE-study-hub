---
sourcePdf: Lab5.pdf
duration: 1.5 hours
---

# Lab 5: Data Integration with Talend (ETL)

## Exercise 1 — Extract (`tFileInputDelimited` → `tLogRow`)

Read `movies.csv` (delimited by `";"`, with header line) and print rows to the console:

1. Launch **Talend** and create project `PW1`.
2. Create Delimited File metadata for `movies.csv` (separator `";"`, enable Header Line).
3. Create Job `Exercise 1`: connect `tFileInputDelimited` (movies) → `tLogRow` via a **Main** link.
4. Execute and document the job.

## Exercise 2 — Transform (`tMap` Inner Join)

Filter `movies` to retain only valid movies matched with valid directors from `directors.csv` (separator `","`, columns `director_id` as `String`, `director_name`):

1. Create Job `Exercise 2` with two `tFileInputDelimited` inputs (`movies` and `directors`).
2. Connect both to a **`tMap`** component (`movies` as Main flow, `directors` as Lookup).
3. Inside `tMap`: join on `director_id`, set **Join Model = `Inner Join`**, and map `title` + `director_name` to `output` → `tLogRow`.
4. Execute and document the job.

## Exercise 3 — Load Valid & Rejected Streams (`InnerJoinReject`)

Split valid matched movies and rejected (unmatched) movies into two different target file formats:

1. Connect `tMap` to **`tFileOutputDelimited`** (`output_CSV`) with **`InnerJoinReject = false`** (valid matched movies + director names).
2. Connect `tMap` to **`tFileOutputXML`** (`output_XML`) with **`InnerJoinReject = true`** (invalid/unmatched movies routed to XML quarantine!).
3. Configure output filenames, execute, and document the job.
