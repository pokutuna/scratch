-- アイオワ州の酒類の週ごとの販売本数 (販売本数の多い 8 カテゴリ)
WITH weekly AS (
  SELECT
    DATE_TRUNC(date, WEEK(MONDAY)) AS week,
    category_name,
    SUM(bottles_sold) AS bottles,
    COUNT(DISTINCT date) AS sales_days,
    AVG(state_bottle_retail) AS avg_price
  FROM `bigquery-public-data.iowa_liquor_sales.sales`
  WHERE date BETWEEN '2017-01-02' AND '2024-12-29'
    AND category_name IS NOT NULL
  GROUP BY week, category_name
),
top AS (
  SELECT category_name FROM weekly GROUP BY category_name
  ORDER BY SUM(bottles) DESC LIMIT 8
)
SELECT weekly.* FROM weekly JOIN top USING (category_name)
ORDER BY category_name, week
