-- 日本の観測所の 2015〜2024 年の日別の気象 (NOAA GSOD)
SELECT
  g.stn, s.name, s.lat, s.lon, s.elev,
  DATE(CAST(g.year AS INT64), CAST(g.mo AS INT64), CAST(g.da AS INT64)) AS date,
  IF(g.temp = 9999.9, NULL, ROUND((g.temp - 32) * 5 / 9, 2)) AS temp_c,
  IF(g.max = 9999.9, NULL, ROUND((g.max - 32) * 5 / 9, 2)) AS max_c,
  IF(g.min = 9999.9, NULL, ROUND((g.min - 32) * 5 / 9, 2)) AS min_c,
  IF(g.dewp = 9999.9, NULL, ROUND((g.dewp - 32) * 5 / 9, 2)) AS dewp_c,
  IF(g.slp = 9999.9, NULL, g.slp) AS slp,
  IF(g.wdsp = '999.9', NULL, SAFE_CAST(g.wdsp AS FLOAT64)) AS wdsp,
  IF(g.prcp = 99.99, NULL, ROUND(g.prcp * 25.4, 1)) AS prcp_mm
FROM `bigquery-public-data.noaa_gsod.gsod20*` AS g
JOIN `bigquery-public-data.noaa_gsod.stations` AS s
  ON g.stn = s.usaf AND g.wban = s.wban
WHERE s.country = 'JA'
  AND _TABLE_SUFFIX BETWEEN '15' AND '24'
