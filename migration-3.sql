ALTER TABLE meetings ADD COLUMN clock_in_opens_at INTEGER;
ALTER TABLE meetings ADD COLUMN clock_out_opens_at INTEGER;
ALTER TABLE meetings ADD COLUMN closed_at INTEGER;
UPDATE meetings SET closed_at=ends_at,clock_out_opens_at=ends_at WHERE ends_at<=unixepoch() AND cancelled=0;
CREATE INDEX IF NOT EXISTS meeting_attendance_phase ON meetings(closed_at,clock_in_opens_at);
