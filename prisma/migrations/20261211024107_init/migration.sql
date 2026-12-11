-- CreateEnum
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AttemptMode" AS ENUM ('FULL_TEST', 'PASSAGE_PRACTICE', 'UNTIMED');

-- CreateEnum
CREATE TYPE "AttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED');

-- CreateTable
CREATE TABLE "candidates" (
    "id" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_seen_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "candidates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_tests" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reading_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_test_versions" (
    "id" TEXT NOT NULL,
    "test_id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "content" JSONB NOT NULL,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reading_test_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_attempts" (
    "id" TEXT NOT NULL,
    "candidate_id" TEXT NOT NULL,
    "test_version_id" TEXT NOT NULL,
    "mode" "AttemptMode" NOT NULL,
    "passage_index" INTEGER,
    "status" "AttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deadline_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3),
    "raw_score" INTEGER,
    "max_score" INTEGER,
    "band_score" DOUBLE PRECISION,

    CONSTRAINT "reading_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reading_attempt_answers" (
    "attempt_id" TEXT NOT NULL,
    "question_number" INTEGER NOT NULL,
    "value" TEXT NOT NULL DEFAULT '',
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "is_correct" BOOLEAN,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "reading_attempt_answers_pkey" PRIMARY KEY ("attempt_id","question_number")
);

-- CreateIndex
CREATE UNIQUE INDEX "candidates_code_hash_key" ON "candidates"("code_hash");

-- CreateIndex
CREATE UNIQUE INDEX "reading_tests_slug_key" ON "reading_tests"("slug");

-- CreateIndex
CREATE INDEX "reading_test_versions_status_idx" ON "reading_test_versions"("status");

-- CreateIndex
CREATE UNIQUE INDEX "reading_test_versions_test_id_version_key" ON "reading_test_versions"("test_id", "version");

-- CreateIndex
CREATE INDEX "reading_attempts_candidate_id_started_at_idx" ON "reading_attempts"("candidate_id", "started_at");

-- AddForeignKey
ALTER TABLE "reading_test_versions" ADD CONSTRAINT "reading_test_versions_test_id_fkey" FOREIGN KEY ("test_id") REFERENCES "reading_tests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_attempts" ADD CONSTRAINT "reading_attempts_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "candidates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_attempts" ADD CONSTRAINT "reading_attempts_test_version_id_fkey" FOREIGN KEY ("test_version_id") REFERENCES "reading_test_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reading_attempt_answers" ADD CONSTRAINT "reading_attempt_answers_attempt_id_fkey" FOREIGN KEY ("attempt_id") REFERENCES "reading_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
