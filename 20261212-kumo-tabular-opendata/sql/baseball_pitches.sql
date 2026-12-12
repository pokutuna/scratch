-- MLB 2016 年の投球 (球種が分かるもの)。投手ごとに重複を除く
SELECT DISTINCT
  gameId, startTime, inningNumber, inningHalf, atBatEventSequenceNumber,
  pitcherId, pitcherFirstName, pitcherLastName, pitcherThrowHand, hitterBatHand,
  pitcherPitchCount, pitchType, pitchTypeDescription, pitchSpeed, pitchZone,
  balls, strikes, outs
FROM `bigquery-public-data.baseball.games_wide`
WHERE pitchType IS NOT NULL AND pitchSpeed > 0
