/-! ## Native comparison (difftest only) -/

def runCase : List Int → String
  | [a, b, c, d] =>
    let out := match result a b c d with
      | some r => toString r
      | none => "FAULT"
    s!"[{a} {b} {c} {d}] => {out}"
  | _ => "bad case"

def runAll : IO Unit := do
  let path ← IO.getEnv "DIFFTEST_CASES"
  let s ← IO.FS.readFile (path.getD "cases.txt")
  for l in s.splitOn "\n" do
    unless l.isEmpty || l.startsWith "#" do
      IO.println (runCase ((l.splitOn " ").filterMap String.toInt?))

#eval runAll
