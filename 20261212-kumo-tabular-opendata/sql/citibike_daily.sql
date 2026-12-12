-- ニューヨークのシェアサイクルの日別の利用回数と、セントラルパークの気象
WITH trips AS (
  SELECT DATE(starttime) AS date, COUNT(*) AS trips
  FROM `bigquery-public-data.new_york_citibike.citibike_trips`
  WHERE starttime IS NOT NULL
  GROUP BY date
),
weather AS (
  SELECT
    DATE(CAST(year AS INT64), CAST(mo AS INT64), CAST(da AS INT64)) AS date,
    IF(max = 9999.9, NULL, ROUND((max - 32) * 5 / 9, 2)) AS max_c,
    IF(min = 9999.9, NULL, ROUND((min - 32) * 5 / 9, 2)) AS min_c,
    IF(prcp = 99.99, NULL, ROUND(prcp * 25.4, 1)) AS prcp_mm,
    IF(sndp = 999.9, 0, ROUND(sndp * 25.4, 1)) AS snow_depth_mm,
    IF(wdsp = '999.9', NULL, SAFE_CAST(wdsp AS FLOAT64)) AS wdsp
  FROM `bigquery-public-data.noaa_gsod.gsod20*`
  WHERE stn = '725053' AND wban = '94728'
    AND _TABLE_SUFFIX BETWEEN '13' AND '18'
)
SELECT * FROM trips JOIN weather USING (date)
ORDER BY date
