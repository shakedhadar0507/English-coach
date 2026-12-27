import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { Client, type Pool } from "pg";
import { ADMIN_URL, createUser, freshDatabase } from "./helpers";
import { seedContent } from "../../scripts/content-seed";

const run = ADMIN_URL ? describe : describe.skip;

run("content updates on a database that is in use", () => {
  let url: string;
  let pool: Pool;
  let learner: string;

  /** Seeds again as if the bundle had changed since the last deploy. */
  async function reseed(label: string) {
    await pool.query("update content_versions set checksum = checksum || '-old'");
    const query = vi.spyOn(Client.prototype, "query");
    try {
      const log: string[] = [];
      await seedContent(url, label, (line: string) => log.push(line));
      return { statements: query.mock.calls.length, written: Number(/(\d+) rows written/.exec(log.join())?.[1]) };
    } finally { query.mockRestore(); }
  }

  beforeAll(async () => {
    ({ url, pool } = await freshDatabase());
    learner = await createUser(pool, "learner@example.com");
    await pool.query("insert into user_vocabulary (user_id, vocabulary_id, saved, reps) select $1, id, true, 3 from vocabulary", [learner]);
    await pool.query("insert into user_word_picks (user_id, vocabulary_id) select $1, id from vocabulary", [learner]);
    await pool.query("insert into exercise_attempts (user_id, exercise_id, client_attempt_id, response, is_correct, score) select $1, id, id::text, '{}', true, 1 from exercises", [learner]);
    await pool.query("insert into lesson_progress (user_id, lesson_id) select $1, id from lessons", [learner]);
  }, 120_000);

  afterAll(async () => { await pool?.end(); });

  const progress = async () => (await pool.query(`select
    (select md5(string_agg(t::text, ',' order by t::text)) from user_vocabulary t) as words,
    (select md5(string_agg(t::text, ',' order by t::text)) from user_word_picks t) as picks,
    (select md5(string_agg(t::text, ',' order by t::text)) from exercise_attempts t) as attempts,
    (select md5(string_agg(t::text, ',' order by t::text)) from lesson_progress t) as lessons`)).rows[0];

  it("writes nothing when the stored content already matches", async () => {
    expect((await reseed("unchanged")).written).toBe(0);
  });

  it("updates only what differs and keeps learners' progress", async () => {
    const before = await progress();
    const { rows: [word] } = await pool.query("select v.id, m.translations_he, e.sentence_en from vocabulary v join vocabulary_meanings m on m.vocabulary_id = v.id and m.sense_order = 1 join vocabulary_examples e on e.vocabulary_id = v.id where v.owner_id is null order by v.lemma, e.sentence_en limit 1");
    await pool.query("update vocabulary_meanings set translations_he = '{ישן}' where vocabulary_id = $1 and sense_order = 1", [word.id]);
    await pool.query("insert into vocabulary_meanings (vocabulary_id, sense_order, definition_en, translations_he) values ($1, 9, 'stale', '{ישן}')", [word.id]);
    await pool.query("update vocabulary_examples set sentence_en = 'stale' where vocabulary_id = $1", [word.id]);
    const { rows: [exercise] } = await pool.query("update exercises set prompt = '{}' where id = (select id from exercises order by slug limit 1) returning id");
    await pool.query("insert into lessons (unit_id, slug, kind, title_en, title_he, status) select id, 'removed-lesson', 'mixed', 'x', 'x', 'approved' from curriculum_units limit 1");
    await pool.query("insert into vocabulary (owner_id, lemma, part_of_speech) values ($1, 'my own word', 'noun')", [learner]);

    const { written } = await reseed("changed");
    expect(written).toBeGreaterThan(0);
    expect(written).toBeLessThan(20);

    const meanings = await pool.query("select translations_he from vocabulary_meanings where vocabulary_id = $1 and (sense_order in (1, 9))", [word.id]);
    expect(meanings.rows).toEqual([{ translations_he: word.translations_he }]);
    const examples = await pool.query("select sentence_en from vocabulary_examples where vocabulary_id = $1", [word.id]);
    expect(examples.rows.map((r) => r.sentence_en)).toContain(word.sentence_en);
    expect(examples.rows.map((r) => r.sentence_en)).not.toContain("stale");
    expect((await pool.query("select prompt from exercises where id = $1", [exercise.id])).rows[0].prompt).not.toEqual({});
    expect((await pool.query("select status from lessons where slug = 'removed-lesson'")).rows[0].status).toBe("retired");
    expect((await pool.query("select 1 from vocabulary where owner_id = $1", [learner])).rowCount).toBe(1);
    expect(await progress()).toEqual(before);
  });

  it("does not send one statement per row, which made deploys take half an hour", async () => {
    expect((await reseed("statements")).statements).toBeLessThan(150);
  });
});
