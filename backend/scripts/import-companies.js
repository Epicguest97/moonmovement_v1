#!/usr/bin/env node
/**
 * Import a startup register CSV into the Company table.
 *
 *   node scripts/import-companies.js <file.csv> [--replace] [--dry-run] [--source dpiit] [--as-of 2026-12-05]
 *
 * Expects the column layout of the DPIIT Startup India register as published on
 * data.gov.in (header names are matched loosely, so "Company Name", "company_name"
 * and "Name of the Startup" all work):
 *   state, city, company_name, legal_name, cin, company_website, company_status,
 *   focus_industry, focus_sector, services_provided, data_as_on
 * Only state, city and a company name are required.
 *
 * --replace   delete existing rows from the same --source first (a clean re-import)
 * --dry-run   parse and match everything, print the report, write nothing
 *
 * Without --replace, rows whose CIN or slug already exists are skipped.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse');
const { resolvePlace, slugify } = require('../src/data/places');

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const flag = (name) => args.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback;
};

if (!file) {
  console.error('Usage: node scripts/import-companies.js <file.csv> [--replace] [--dry-run] [--source dpiit] [--as-of YYYY-MM-DD]');
  process.exit(1);
}

const SOURCE = opt('source', 'dpiit');
const DRY = flag('dry-run');
const REPLACE = flag('replace');
const AS_OF_ARG = opt('as-of', null);

// Header aliases -> field
const HEADERS = {
  state: ['state', 'state_name', 'state_ut'],
  city: ['city', 'district', 'city_name', 'district_name'],
  name: ['company_name', 'name', 'startup_name', 'name_of_the_startup', 'entity_name', 'brand_name'],
  legalName: ['legal_name', 'registered_name', 'company_legal_name'],
  cin: ['cin', 'cin_llpin', 'cin_number', 'registration_number'],
  website: ['company_website', 'website', 'url', 'website_url'],
  status: ['company_status', 'status', 'stage'],
  industry: ['focus_industry', 'industry'],
  sector: ['focus_sector', 'sector'],
  services: ['services_provided', 'services', 'service_area'],
  asOf: ['data_as_on', 'as_of', 'as_on'],
};
const headerKey = (h) => String(h).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

const clean = (v) => {
  if (v == null) return null;
  const s = String(v).replace(/\s+/g, ' ').trim();
  return s && !/^(na|n\/a|nil|null|none|-|--|0)$/i.test(s) ? s : null;
};

const titleCase = (s) =>
  s && s === s.toUpperCase() ? s.toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()) : s;

const normaliseWebsite = (w) => {
  const s = clean(w);
  if (!s || /\s/.test(s) || !/\./.test(s)) return null;
  return /^https?:\/\//i.test(s) ? s : `https://${s.replace(/^\/+/, '')}`;
};

const parseDate = (s) => {
  if (!s) return null;
  const m = String(s).match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/); // dd-mm-yyyy
  const d = m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])) : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

async function main() {
  const prisma = DRY ? null : require('../src/utils/prisma');
  const parser = fs.createReadStream(path.resolve(file)).pipe(
    parse({ columns: (h) => h.map(headerKey), bom: true, relax_column_count: true, skip_empty_lines: true, trim: true }),
  );

  let fields = null;
  const seenSlugs = new Set();
  const seenCins = new Set();
  const report = { rows: 0, kept: 0, noName: 0, noState: 0, dupes: 0, city: 0, state: 0 };
  const unmatchedCities = new Map(); // "City, State" -> count
  const unknownStates = new Map();
  const rows = [];
  let asOf = AS_OF_ARG ? parseDate(AS_OF_ARG) : null;

  for await (const rec of parser) {
    if (!fields) {
      const keys = Object.keys(rec);
      fields = Object.fromEntries(
        Object.entries(HEADERS).map(([f, names]) => [f, names.find((n) => keys.includes(n)) || null]),
      );
      const missing = ['state', 'city', 'name'].filter((f) => !fields[f]);
      if (missing.length) {
        console.error(`Missing required column(s): ${missing.join(', ')}. Found: ${keys.join(', ')}`);
        process.exit(1);
      }
      console.log('Column mapping:', fields);
    }
    report.rows++;
    const get = (f) => (fields[f] ? clean(rec[fields[f]]) : null);

    const name = titleCase(get('name'));
    if (!name) { report.noName++; continue; }
    const state = get('state');
    const city = get('city') || '';
    const resolved = resolvePlace(state, city);
    if (!resolved) {
      report.noState++;
      unknownStates.set(state || '(blank)', (unknownStates.get(state || '(blank)') || 0) + 1);
      continue;
    }
    const cin = get('cin') ? get('cin').toUpperCase() : null;
    if (cin && seenCins.has(cin)) { report.dupes++; continue; }

    report[resolved.precision]++;
    if (resolved.precision === 'state' && city) {
      const k = `${titleCase(city)}, ${resolved.place.state}`;
      unmatchedCities.set(k, (unmatchedCities.get(k) || 0) + 1);
    }

    // slug: name, then name-city, then name-city-n
    const base = slugify(name).slice(0, 80) || 'company';
    let slug = base;
    if (seenSlugs.has(slug)) slug = `${base}-${slugify(city || resolved.place.name)}`.slice(0, 100);
    for (let n = 2; seenSlugs.has(slug); n++) slug = `${base}-${n}`;
    seenSlugs.add(slug);
    if (cin) seenCins.add(cin);

    if (!asOf && get('asOf')) asOf = parseDate(get('asOf'));
    rows.push({
      slug,
      name,
      legalName: titleCase(get('legalName')),
      cin,
      website: normaliseWebsite(get('website')),
      status: get('status'),
      industry: get('industry'),
      sector: get('sector'),
      services: get('services'),
      state: resolved.place.state,
      // matched cities use their canonical name ("Bangalore Urban" -> "Bengaluru"); others keep the register's spelling
      city: resolved.precision === 'city' ? resolved.place.name : titleCase(city) || resolved.place.name,
      placeSlug: resolved.place.slug,
      precision: resolved.precision,
      dpiitRecognised: SOURCE === 'dpiit',
      source: SOURCE,
    });
    report.kept++;
  }

  for (const r of rows) r.sourceAsOf = asOf;

  console.log('\nParsed', report);
  const top = (m, n = 25) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
  if (unmatchedCities.size) {
    console.log(`\n${unmatchedCities.size} cities placed at their state centre. Most common (add to src/data/places.js to place precisely):`);
    for (const [k, v] of top(unmatchedCities)) console.log(`  ${String(v).padStart(6)}  ${k}`);
  }
  if (unknownStates.size) {
    console.log('\nRows skipped for an unrecognised state:');
    for (const [k, v] of top(unknownStates)) console.log(`  ${String(v).padStart(6)}  ${k}`);
  }

  if (DRY) {
    console.log('\nDry run: nothing written.');
    return;
  }

  if (REPLACE) {
    const { count } = await prisma.company.deleteMany({ where: { source: SOURCE } });
    console.log(`\nDeleted ${count} existing "${SOURCE}" rows.`);
  }

  let written = 0;
  for (let i = 0; i < rows.length; i += 2000) {
    const { count } = await prisma.company.createMany({ data: rows.slice(i, i + 2000), skipDuplicates: true });
    written += count;
    process.stdout.write(`\rWriting… ${Math.min(i + 2000, rows.length)}/${rows.length}`);
  }
  console.log(`\nInserted ${written} companies (${rows.length - written} already existed).`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
