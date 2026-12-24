CREATE TABLE daily_balance_next (
  day INTEGER NOT NULL,
  game INTEGER NOT NULL CHECK(game BETWEEN 0 AND 5),
  bucket INTEGER NOT NULL CHECK(bucket BETWEEN -1 AND 1000),
  tally INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day,game,bucket)
);
INSERT INTO daily_balance_next(day,game,bucket,tally) SELECT day,game,bucket,tally FROM daily_balance;
DROP TABLE daily_balance;
ALTER TABLE daily_balance_next RENAME TO daily_balance;
