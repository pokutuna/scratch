/-! ## Native comparison (difftest only) -/

def runCase : List Int → String
  | target :: xs =>
    let out := match result xs target with
      | some r => toString r
      | none => "FAULT"
    "[" ++ " ".intercalate ((target :: xs).map toString) ++ "] => " ++ out
  | [] => "bad case"

def runAll : IO Unit := do
  let path ← IO.getEnv "DIFFTEST_CASES"
  let s ← IO.FS.readFile (path.getD "cases.txt")
  for l in s.splitOn "\n" do
    unless l.isEmpty || l.startsWith "#" do
      IO.println (runCase ((l.splitOn " ").filterMap String.toInt?))

#eval runAll
