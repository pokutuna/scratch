-- シカゴのタクシーの 2022 年の乗車 (ブロックの約 1% を標本にする)
SELECT
  trip_start_timestamp,
  trip_seconds,
  trip_miles,
  pickup_community_area,
  dropoff_community_area,
  fare
FROM `bigquery-public-data.chicago_taxi_trips.taxi_trips` TABLESAMPLE SYSTEM (1 PERCENT)
WHERE trip_start_timestamp >= '2022-01-01' AND trip_start_timestamp < '2023-01-01'
  AND fare > 0 AND trip_miles > 0 AND trip_seconds > 0
