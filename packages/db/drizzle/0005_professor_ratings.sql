CREATE TABLE "professor_ratings" (
	"profile_id" integer PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"average_score" real,
	"rating_count" integer NOT NULL,
	"refresh_started_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "professor_ratings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE POLICY "read access for all users policy" ON "professor_ratings" AS PERMISSIVE FOR SELECT TO public USING (true);