# BigQuery の公開データセットからデータを取得する。
# クエリを実行する GCP プロジェクトを .env の BQ_PROJECT に書く (.env.example を参照)。
-include .env
export

MAX_BYTES := 10000000000  # 1 クエリのスキャンの上限 (10 GB)
QUERIES := $(basename $(notdir $(wildcard sql/*.sql)))

.PHONY: download dry-run
download: $(QUERIES:%=data/%.csv)

data/%.csv: sql/%.sql
	@test -n "$(BQ_PROJECT)" || (echo "BQ_PROJECT を .env に書く" && exit 1)
	@mkdir -p data
	bq query --project_id=$(BQ_PROJECT) --use_legacy_sql=false \
	  --maximum_bytes_billed=$(MAX_BYTES) --format=csv --max_rows=2000000 --quiet < $< > $@

dry-run:
	@for q in $(QUERIES); do \
	  printf "%-24s " $$q; \
	  bq query --project_id=$(BQ_PROJECT) --use_legacy_sql=false --dry_run --format=json < sql/$$q.sql \
	    | jq -r '(.statistics.totalBytesProcessed | tonumber / 1e9 | tostring) + " GB"'; \
	done
