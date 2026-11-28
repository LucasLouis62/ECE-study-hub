# Optional refresher: Python, tables and denominators

This support is not a required activity in the 3 h 30 plan. Use only the section suggested by a readiness-check explanation. No environment installation is required to read it.

## R1 - Lists, dictionaries and function calls

A list keeps an ordered collection. Python indexes start at zero: in `values = [10, 20, 30]`, `values[1]` is 20. A dictionary associates a key with a value: in `record = {"species": "setosa", "length": 1.4}`, `record["length"]` is 1.4. A function call such as `len(values)` returns a result; it does not change the variable into that result unless you assign it.

Try predicting `len(values)` and `record["species"]` before running them. The outputs are 3 and `"setosa"`. The index is a position; the dictionary key is a label.

## R2 - Rows, columns and selection

A pandas DataFrame is a table. A row is an observation at the grain defined by its source; a column is a variable. `table["length"]` selects one column. `table.loc[table["length"] >= 2]` selects rows satisfying a condition. It does not count them or average their lengths.

The examples in the main notebooks load the data for you, then explain their grouping operations. Keep the distinction between selecting observations and summarising them. Reference: https://pandas.pydata.org/docs/getting_started/intro_tutorials/03_subset_data.html.

## R3 - Denominators and units

If 6 of 20 included records meet a condition, the proportion is `6 / 20 = 0.3` and its percentage display is 30%. A count has a unit such as records; a measured length might be in centimetres. A proportion needs an identified denominator, not a physical unit.

Suppose the 20 records were selected from an original file of 100. Then `6 / 20` answers a within-subset question; `6 / 100` answers an original-sample question. The numerator is unchanged, but the questions differ. Do not round the intermediate proportions merely to make a displayed total reach exactly 100%.

## R4 - Reading rather than installing a notebook

A text cell explains the task; a code cell runs Python. In Jupyter, select a code cell and use the Run control or Shift+Enter to execute it. Run earlier cells first when later cells use their variables. The chart visible in a saved notebook may be an earlier output; inspect a fresh execution to check your own result. Setup is supplied for these blocks; local environment management is taught in Block 3.
