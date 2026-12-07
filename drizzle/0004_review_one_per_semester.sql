-- One visible review per user per course-instructor per semester.
--
-- Old data may already break the rule. Keep each user's newest visible review
-- in every (course, instructor, semester) group and hide the rest, so the
-- unique index can be built without deleting anything.
UPDATE "review" SET "hidden" = true
WHERE "id" IN (
    SELECT "id" FROM (
        SELECT "id", row_number() OVER (
            PARTITION BY "user_id", "course_id", "instructor_id", "semester_id"
            ORDER BY "created" DESC, "id" DESC
        ) AS rn
        FROM "review"
        WHERE "hidden" = false
          AND "course_id" IS NOT NULL
          AND "instructor_id" IS NOT NULL
    ) ranked
    WHERE rn > 1
);
--> statement-breakpoint
CREATE UNIQUE INDEX "review_user_id_course_id_instructor_id_semester_id_uniq" ON "review" USING btree ("user_id","course_id","instructor_id","semester_id") WHERE hidden = false;
