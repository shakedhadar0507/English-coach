/**
 * Validates the curriculum bundle and loads it into Postgres idempotently.
 * Refuses to seed if validation reports any error. Content removed from the
 * bundle is retired (not deleted) so historical attempts stay intact.
 *
 * Rows are sent in bulk and only rows that differ are written, so the time does
 * not depend on how far away the database is: one statement per ~1,000 rows
 * instead of one round trip per row. Existing rows keep their id, which is what
 * learners' progress, saved words and picks point at.
 *
 * Usage: DATABASE_URL=... npx tsx scripts/content-seed.ts [--label=v2026.11.19]
 */
import { Client } from "pg";
import { bundle, categories, levels } from "../content";
import { validateBundle } from "../content/validate";
import type { Exercise } from "../content/schema";

const CHUNK = 1000;

interface Upsert {
  table: string;
  /** Column name -> Postgres type. A row is rewritten only when one of these differs. */
  columns: Record<string, string>;
  /** Conflict target, e.g. "(slug)". */
  conflict: string;
  /** Columns that identify the row and are never updated. */
  keys: string[];
  /** Stamped on rows that are inserted or changed, but not itself a reason to rewrite a row. */
  versionId?: string;
}

function chunks<T>(rows: readonly T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += CHUNK) out.push(rows.slice(i, i + CHUNK));
  return out;
}

/** Inserts missing rows and updates changed ones. Returns how many rows were written. */
async function upsert(client: Client, { table, columns, conflict, keys, versionId }: Upsert, rows: Record<string, unknown>[]) {
  const names = Object.keys(columns);
  const compared = names.filter((n) => !keys.includes(n));
  const version = versionId ? ["content_version_id"] : [];
  const sql = `insert into public.${table} as t (${[...names, ...version].join(", ")})
    select ${[...names.map((n) => `x.${n}`), ...version.map(() => "$2::uuid")].join(", ")}
    from jsonb_to_recordset($1::jsonb) as x(${names.map((n) => `${n} ${columns[n]}`).join(", ")})
    on conflict ${conflict} do update set ${[...compared, ...version].map((n) => `${n} = excluded.${n}`).join(", ")}
    where (${compared.map((n) => `t.${n}`).join(", ")}) is distinct from (${compared.map((n) => `excluded.${n}`).join(", ")})`;
  let written = 0;
  for (const part of chunks(rows)) {
    const res = await client.query(sql, [JSON.stringify(part), ...(versionId ? [versionId] : [])]);
    written += res.rowCount ?? 0;
  }
  return written;
}

export async function seedContent(connectionString: string, label?: string, log = console.log) {
  const { issues, checksum, counts, parsed } = validateBundle(bundle);
  const errors = issues.filter((i) => i.severity === "error");
  if (errors.length) throw new Error(`Content validation failed with ${errors.length} errors; run npm run content:validate`);

  const client = new Client({ connectionString });
  await client.connect();
  const q = (sql: string, params: unknown[] = []) => client.query(sql, params);
  try {
    await q("begin");
    const existing = await q("select id from public.content_versions where checksum = $1", [checksum]);
    if (existing.rowCount) {
      log(`content ${checksum} already seeded`);
      await q("rollback");
      return;
    }
    const versionLabel = label ?? `seed-${new Date().toISOString().slice(0, 10)}-${checksum}`;
    const { rows: [version] } = await q(
      "insert into public.content_versions (label, source, checksum, item_counts) values ($1, 'seed:hand-authored', $2, $3) returning id",
      [versionLabel, checksum, counts],
    );
    const vid = version.id as string;

    let written = 0;
    const put = async (spec: Upsert, rows: Record<string, unknown>[]) => { written += await upsert(client, spec, rows); };
    const idsBySlug = async (table: string) =>
      new Map((await q(`select slug, id from public.${table}`)).rows.map((r) => [r.slug as string, r.id as string]));
    /** Makes a unit link table match the bundle exactly. */
    const syncLinks = async (table: string, column: string, unitIds: string[], links: { unit_id: string; ref: string }[]) => {
      const wanted = [JSON.stringify(links)];
      const removed = await q(`delete from public.${table} t where t.unit_id = any($2::uuid[]) and not exists (
        select 1 from jsonb_to_recordset($1::jsonb) as x(unit_id uuid, ref uuid) where x.unit_id = t.unit_id and x.ref = t.${column})`, [...wanted, unitIds]);
      const added = await q(`insert into public.${table} (unit_id, ${column})
        select x.unit_id, x.ref from jsonb_to_recordset($1::jsonb) as x(unit_id uuid, ref uuid) on conflict do nothing`, wanted);
      written += (removed.rowCount ?? 0) + (added.rowCount ?? 0);
    };

    await q(`insert into public.content_validation_results (content_version_id, entity_type, entity_slug, severity, code, message)
      select $2::uuid, x.entity, x.slug, x.severity, x.code, x.message
      from jsonb_to_recordset($1::jsonb) as x(entity text, slug text, severity text, code text, message text)`, [JSON.stringify(issues), vid]);

    await put({
      table: "curriculum_levels", conflict: "(code)", keys: ["code", "ordinal"],
      columns: { code: "public.cefr_level", ordinal: "smallint", title_en: "text", title_he: "text", description_en: "text", description_he: "text" },
    }, [...levels]);
    await put({
      table: "curriculum_categories", conflict: "(slug)", keys: ["slug"],
      columns: { slug: "text", title_en: "text", title_he: "text", sort: "smallint" },
    }, categories.map((c, i) => ({ ...c, sort: i })));

    await put({
      table: "grammar_topics", conflict: "(slug)", keys: ["slug"],
      columns: {
        slug: "text", level: "public.cefr_level", title_en: "text", title_he: "text", summary_en: "text", summary_he: "text",
        rules: "jsonb", examples: "jsonb", common_mistakes: "jsonb", sort: "integer",
      },
    }, parsed.grammar.map((g, i) => ({
      slug: g.slug, level: g.level, title_en: g.title_en, title_he: g.title_he, summary_en: g.summary_en, summary_he: g.summary_he,
      rules: g.rules, examples: g.examples, common_mistakes: g.mistakes, sort: i,
    })));
    const grammarIds = await idsBySlug("grammar_topics");

    await put({
      table: "vocabulary", conflict: "(lower(lemma), part_of_speech) where owner_id is null", keys: ["lemma", "part_of_speech"],
      columns: {
        lemma: "text", part_of_speech: "text", level: "public.cefr_level", ipa_us: "text",
        tags: "text[]", synonyms: "text[]", antonyms: "text[]", related: "text[]",
      },
    }, parsed.vocabulary.map((v) => ({
      lemma: v.lemma, part_of_speech: v.pos, level: v.level, ipa_us: v.ipa ?? null,
      tags: v.tags, synonyms: v.synonyms, antonyms: v.antonyms, related: v.related,
    })));
    const storedWords = await q(`select v.id, lower(v.lemma) || '|' || v.part_of_speech as key,
        coalesce((select json_agg(json_build_array(e.sentence_en, e.translation_he)) from public.vocabulary_examples e where e.vocabulary_id = v.id), '[]') as examples
      from public.vocabulary v where v.owner_id is null`);
    const wordByKey = new Map(storedWords.rows.map((r) => [r.key as string, { id: r.id as string, examples: r.examples as [string, string | null][] }]));
    const words = parsed.vocabulary.map((v) => {
      const stored = wordByKey.get(`${v.lemma.toLowerCase()}|${v.pos}`);
      if (!stored) throw new Error(`Vocabulary row missing after upsert: ${v.lemma} (${v.pos})`);
      return { ...v, id: stored.id, storedExamples: stored.examples };
    });
    const vocabIds = new Map(words.map((w) => [w.lemma.toLowerCase(), w.id]));

    await put({
      table: "vocabulary_meanings", conflict: "(vocabulary_id, sense_order)", keys: ["vocabulary_id", "sense_order"],
      columns: { vocabulary_id: "uuid", sense_order: "smallint", definition_en: "text", translations_he: "text[]", usage_note_he: "text", register: "text" },
    }, words.flatMap((w) => w.meanings.map((m, i) => ({
      vocabulary_id: w.id, sense_order: i + 1, definition_en: m.en, translations_he: m.he, usage_note_he: m.note_he ?? null, register: m.register ?? null,
    }))));
    const extraMeanings = await q(`delete from public.vocabulary_meanings m
      using jsonb_to_recordset($1::jsonb) as x(id uuid, senses smallint) where m.vocabulary_id = x.id and m.sense_order > x.senses`,
      [JSON.stringify(words.map((w) => ({ id: w.id, senses: w.meanings.length })))]);
    written += extraMeanings.rowCount ?? 0;

    // Examples have no natural key: a word whose examples differ gets all of them replaced, in bundle order.
    const exampleSet = (examples: [string, string | null][]) => JSON.stringify(examples.map((e) => JSON.stringify(e)).sort());
    const changedExamples = words
      .map((w) => ({ id: w.id, stored: w.storedExamples, wanted: w.examples.map((e): [string, string | null] => [e.en, e.he ?? null]) }))
      .filter((w) => exampleSet(w.stored) !== exampleSet(w.wanted));
    await q("delete from public.vocabulary_examples where vocabulary_id = any($1::uuid[])", [changedExamples.map((w) => w.id)]);
    for (const part of chunks(changedExamples.flatMap((w) => w.wanted.map(([en, he]) => ({ id: w.id, en, he }))))) {
      const res = await q(`insert into public.vocabulary_examples (vocabulary_id, sentence_en, translation_he)
        select x.id, x.en, x.he from jsonb_to_recordset($1::jsonb) as x(id uuid, en text, he text)`, [JSON.stringify(part)]);
      written += res.rowCount ?? 0;
    }

    await put({
      table: "listening_materials", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: {
        slug: "text", level: "public.cefr_level", format: "text", title_en: "text", title_he: "text", context_he: "text",
        segments: "jsonb", glossary: "jsonb", accent: "public.accent", status: "public.content_status",
      },
    }, parsed.listening.map((l) => ({
      slug: l.slug, level: l.level, format: l.format, title_en: l.title_en, title_he: l.title_he, context_he: l.context_he ?? null,
      segments: l.segments, glossary: l.glossary, accent: l.accent, status: "approved",
    })));
    const listeningIds = await idsBySlug("listening_materials");

    const exerciseRefs = (ex: Exercise) => ({
      grammar_topic_id: ex.grammar ? grammarIds.get(ex.grammar) ?? null : null,
      vocabulary_id: ex.vocab ? vocabIds.get(ex.vocab.toLowerCase()) ?? null : null,
      listening_material_id: "listening" in ex ? listeningIds.get(ex.listening) ?? null : null,
    });
    const publicPrompt = (ex: Exercise) => ({
      ...ex.prompt,
      ...("segment" in ex ? { segment: ex.segment } : {}),
    });

    const modules = parsed.courses.flatMap((c) => c.modules.map((m, sort) => ({ ...m, sort, course: c.slug })));
    const units = modules.flatMap((m) => m.units.map((u, sort) => ({ ...u, sort, module: m.slug })));
    const lessons = units.flatMap((u) => u.lessons.map((l, sort) => ({ ...l, sort, unit: u.slug, level: u.level })));
    const exercises = lessons.flatMap((l) => l.exercises.map((ex, sort) => ({ ex, sort, slug: `${l.slug}-${ex.id ?? sort + 1}`, lesson: l.slug, level: l.level })));

    const retire = async (table: string, slugs: string[]) => {
      const res = await q(`update public.${table} set status = 'retired' where status = 'approved' and slug <> all($1::text[])`, [slugs]);
      written += res.rowCount ?? 0;
    };
    await retire("lessons", lessons.map((l) => l.slug));
    await retire("exercises", exercises.map((e) => e.slug));
    await retire("curriculum_units", units.map((u) => u.slug));
    await retire("curriculum_courses", parsed.courses.map((c) => c.slug));

    await put({
      table: "curriculum_courses", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: {
        slug: "text", category_slug: "text", level: "public.cefr_level", title_en: "text", title_he: "text",
        description_en: "text", description_he: "text", goals: "public.learning_goal[]", sort: "integer", status: "public.content_status",
      },
    }, parsed.courses.map((c, i) => ({
      slug: c.slug, category_slug: c.category, level: c.level, title_en: c.title_en, title_he: c.title_he,
      description_en: c.description_en, description_he: c.description_he, goals: c.goals, sort: i, status: "approved",
    })));
    const courseIds = await idsBySlug("curriculum_courses");

    await put({
      table: "curriculum_modules", conflict: "(slug)", keys: ["slug"],
      columns: { slug: "text", course_id: "uuid", title_en: "text", title_he: "text", sort: "integer" },
    }, modules.map((m) => ({ slug: m.slug, course_id: courseIds.get(m.course), title_en: m.title_en, title_he: m.title_he, sort: m.sort })));
    const moduleIds = await idsBySlug("curriculum_modules");

    await put({
      table: "curriculum_units", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: {
        slug: "text", module_id: "uuid", level: "public.cefr_level", title_en: "text", title_he: "text", objectives: "jsonb",
        prerequisites: "text[]", completion_criteria: "jsonb", sort: "integer", status: "public.content_status",
      },
    }, units.map((u) => ({
      slug: u.slug, module_id: moduleIds.get(u.module), level: u.level, title_en: u.title_en, title_he: u.title_he, objectives: u.objectives,
      prerequisites: u.prerequisites, completion_criteria: u.completion, sort: u.sort, status: "approved",
    })));
    const unitIds = await idsBySlug("curriculum_units");

    const bundledUnitIds = units.map((u) => unitIds.get(u.slug)!);
    await syncLinks("unit_grammar_topics", "grammar_topic_id", bundledUnitIds,
      units.flatMap((u) => u.grammar.map((g) => ({ unit_id: unitIds.get(u.slug)!, ref: grammarIds.get(g)! }))));
    await syncLinks("unit_vocabulary", "vocabulary_id", bundledUnitIds,
      units.flatMap((u) => u.vocabulary.map((w) => ({ unit_id: unitIds.get(u.slug)!, ref: vocabIds.get(w.toLowerCase())! }))));

    await put({
      table: "lessons", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: {
        slug: "text", unit_id: "uuid", kind: "public.lesson_kind", title_en: "text", title_he: "text", intro_en: "text", intro_he: "text",
        estimated_minutes: "smallint", sort: "integer", status: "public.content_status",
      },
    }, lessons.map((l) => ({
      slug: l.slug, unit_id: unitIds.get(l.unit), kind: l.kind, title_en: l.title_en, title_he: l.title_he, intro_en: l.intro_en, intro_he: l.intro_he,
      estimated_minutes: l.minutes, sort: l.sort, status: "approved",
    })));
    const lessonIds = await idsBySlug("lessons");

    await put({
      table: "exercises", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: {
        slug: "text", lesson_id: "uuid", type: "public.exercise_type", skill: "public.skill", level: "public.cefr_level", prompt: "jsonb",
        explanation_en: "text", explanation_he: "text", grammar_topic_id: "uuid", vocabulary_id: "uuid", listening_material_id: "uuid",
        sort: "integer", status: "public.content_status",
      },
    }, exercises.map(({ ex, slug, lesson, level, sort }) => ({
      slug, lesson_id: lessonIds.get(lesson), type: ex.type, skill: ex.skill, level, prompt: publicPrompt(ex),
      explanation_en: ex.explanation_en, explanation_he: ex.explanation_he, ...exerciseRefs(ex), sort, status: "approved",
    })));
    const exerciseIds = await idsBySlug("exercises");
    await put({
      table: "exercise_keys", conflict: "(exercise_id)", keys: ["exercise_id"],
      columns: { exercise_id: "uuid", answer: "jsonb" },
    }, exercises.map(({ ex, slug }) => ({ exercise_id: exerciseIds.get(slug), answer: ex.answer })));

    await put({
      table: "assessment_items", conflict: "(slug)", keys: ["slug"], versionId: vid,
      columns: { slug: "text", skill: "public.skill", level: "public.cefr_level", type: "public.exercise_type", prompt: "jsonb", status: "public.content_status" },
    }, parsed.assessment.map((a) => ({
      slug: a.slug, skill: a.skill, level: a.level, type: a.exercise.type, status: "approved",
      prompt: { ...publicPrompt(a.exercise), ...("listening" in a.exercise ? { listening: a.exercise.listening } : {}) },
    })));
    const itemIds = await idsBySlug("assessment_items");
    await put({
      table: "assessment_item_keys", conflict: "(item_id)", keys: ["item_id"],
      columns: { item_id: "uuid", answer: "jsonb" },
    }, parsed.assessment.map((a) => ({ item_id: itemIds.get(a.slug), answer: a.exercise.answer })));

    await q("commit");
    log(`seeded content ${versionLabel}: ${written} rows written, ${JSON.stringify(counts)}`);
  } catch (e) {
    await q("rollback").catch(() => {});
    throw e;
  } finally {
    await client.end();
  }
}

if (process.argv[1]?.endsWith("content-seed.ts")) {
  const url = process.env.DATABASE_URL;
  if (!url) { console.error("DATABASE_URL missing"); process.exit(1); }
  const label = process.argv.find((a) => a.startsWith("--label="))?.slice(8);
  seedContent(url, label).catch((e) => { console.error(e); process.exit(1); });
}
