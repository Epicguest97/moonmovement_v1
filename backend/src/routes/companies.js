const express = require('express');
const prisma = require('../utils/prisma');
const { getPlace, allPlaces, haversineKm, findState } = require('../data/places');

const companies = express.Router();
const places = express.Router();

// --- tiny in-memory cache: aggregates over the whole register change only on import
const cache = new Map();
const cached = async (key, ttlMs, fn) => {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await fn();
  cache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
};
const TEN_MIN = 10 * 60 * 1000;

const publicCompany = {
  id: true,
  slug: true,
  name: true,
  legalName: true,
  cin: true,
  website: true,
  status: true,
  industry: true,
  sector: true,
  services: true,
  state: true,
  city: true,
  placeSlug: true,
  precision: true,
  dpiitRecognised: true,
  source: true,
  sourceAsOf: true,
};
const listFields = {
  slug: true,
  name: true,
  website: true,
  status: true,
  industry: true,
  sector: true,
  state: true,
  city: true,
  placeSlug: true,
  precision: true,
  dpiitRecognised: true,
};

const str = (v, max = 120) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined);

/** Shared filter parsing for list + map endpoints */
function buildWhere(q) {
  const where = {};
  const search = str(q.q, 80);
  if (search) where.name = { contains: search, mode: 'insensitive' };
  const industry = str(q.industry);
  if (industry) where.industry = industry;
  const place = str(q.place);
  if (place) where.placeSlug = place;
  const state = str(q.state);
  if (state) where.state = findState(state)?.state || state;
  return where;
}

const placeSummary = (p) => p && { slug: p.slug, name: p.name, state: p.state, lat: p.lat, lng: p.lng, precision: p.precision };

// GET /api/companies/stats — headline numbers + filter options
companies.get('/stats', async (req, res) => {
  try {
    const stats = await cached('stats', TEN_MIN, async () => {
      const [total, byPlace, byIndustry, byPrecision, latest] = await Promise.all([
        prisma.company.count(),
        prisma.company.groupBy({ by: ['placeSlug'], _count: { _all: true } }),
        prisma.company.groupBy({
          by: ['industry'],
          _count: { _all: true },
          where: { industry: { not: null } },
          orderBy: { _count: { industry: 'desc' } },
        }),
        prisma.company.groupBy({ by: ['precision'], _count: { _all: true } }),
        prisma.company.findFirst({ where: { sourceAsOf: { not: null } }, orderBy: { sourceAsOf: 'desc' }, select: { sourceAsOf: true } }),
      ]);
      const states = new Set(byPlace.map((p) => getPlace(p.placeSlug)?.state).filter(Boolean));
      return {
        total,
        places: byPlace.filter((p) => getPlace(p.placeSlug)?.precision === 'city').length,
        states: states.size,
        precision: Object.fromEntries(byPrecision.map((p) => [p.precision, p._count._all])),
        industries: byIndustry.map((i) => ({ name: i.industry, count: i._count._all })),
        asOf: latest?.sourceAsOf || null,
      };
    });
    res.json(stats);
  } catch (error) {
    console.error('Company stats error:', error);
    res.status(500).json({ error: 'Failed to load stats' });
  }
});

// GET /api/companies?q=&industry=&place=&state=&page=&limit=
companies.get('/', async (req, res) => {
  try {
    const where = buildWhere(req.query);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 24, 1), 60);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const [total, items] = await Promise.all([
      prisma.company.count({ where }),
      prisma.company.findMany({
        where,
        select: listFields,
        // companies with a website and a stated industry first: they are the most useful to browse
        orderBy: [{ website: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit), limit });
  } catch (error) {
    console.error('Company list error:', error);
    res.status(500).json({ error: 'Failed to load companies' });
  }
});

// GET /api/companies/:slug
companies.get('/:slug', async (req, res) => {
  try {
    const company = await prisma.company.findUnique({ where: { slug: req.params.slug }, select: publicCompany });
    if (!company) return res.status(404).json({ error: 'Company not found' });
    const [sameIndustry, nearby] = await Promise.all([
      company.industry
        ? prisma.company.findMany({
            where: { placeSlug: company.placeSlug, industry: company.industry, slug: { not: company.slug } },
            select: listFields,
            orderBy: [{ website: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
            take: 6,
          })
        : [],
      prisma.company.count({ where: { placeSlug: company.placeSlug } }),
    ]);
    res.json({ ...company, place: placeSummary(getPlace(company.placeSlug)), placeCount: nearby, related: sameIndustry });
  } catch (error) {
    console.error('Company detail error:', error);
    res.status(500).json({ error: 'Failed to load company' });
  }
});

// GET /api/places?industry= — map bubbles: one per place with its company count
places.get('/', async (req, res) => {
  try {
    const where = buildWhere({ industry: req.query.industry });
    const key = `places:${where.industry || ''}`;
    const data = await cached(key, TEN_MIN, async () => {
      const groups = await prisma.company.groupBy({ by: ['placeSlug'], _count: { _all: true }, where });
      return groups
        .map((g) => ({ ...placeSummary(getPlace(g.placeSlug)), count: g._count._all }))
        .filter((p) => p.slug)
        .sort((a, b) => b.count - a.count);
    });
    res.json(data);
  } catch (error) {
    console.error('Places error:', error);
    res.status(500).json({ error: 'Failed to load places' });
  }
});

// GET /api/places/:slug — city page: counts, what it builds, nearby places
places.get('/:slug', async (req, res) => {
  try {
    const place = getPlace(req.params.slug);
    if (!place) return res.status(404).json({ error: 'Place not found' });
    const data = await cached(`place:${place.slug}`, TEN_MIN, async () => {
      const where = { placeSlug: place.slug };
      const [count, industries, statuses, withWebsite, counts] = await Promise.all([
        prisma.company.count({ where }),
        prisma.company.groupBy({
          by: ['industry'],
          _count: { _all: true },
          where: { ...where, industry: { not: null } },
          orderBy: { _count: { industry: 'desc' } },
          take: 14,
        }),
        prisma.company.groupBy({ by: ['status'], _count: { _all: true }, where: { ...where, status: { not: null } } }),
        prisma.company.count({ where: { ...where, website: { not: null } } }),
        prisma.company.groupBy({ by: ['placeSlug'], _count: { _all: true } }),
      ]);
      const countBySlug = new Map(counts.map((c) => [c.placeSlug, c._count._all]));
      const nearby = allPlaces
        .filter((p) => p.slug !== place.slug && p.precision === 'city' && countBySlug.get(p.slug))
        .map((p) => ({ ...placeSummary(p), count: countBySlug.get(p.slug), km: Math.round(haversineKm(place, p)) }))
        .sort((a, b) => a.km - b.km)
        .slice(0, 6);
      // a state's precise cities, for state-level pages
      const cities =
        place.precision === 'state'
          ? allPlaces
              .filter((p) => p.precision === 'city' && p.state === place.state && countBySlug.get(p.slug))
              .map((p) => ({ ...placeSummary(p), count: countBySlug.get(p.slug) }))
              .sort((a, b) => b.count - a.count)
          : [];
      const rank =
        place.precision === 'city'
          ? [...countBySlug.entries()]
              .filter(([s]) => getPlace(s)?.precision === 'city')
              .sort((a, b) => b[1] - a[1])
              .findIndex(([s]) => s === place.slug) + 1
          : null;
      return {
        place: placeSummary(place),
        count,
        withWebsite,
        rank: rank || null,
        industries: industries.map((i) => ({ name: i.industry, count: i._count._all })),
        statuses: statuses.map((s) => ({ name: s.status, count: s._count._all })).sort((a, b) => b.count - a.count),
        nearby,
        cities,
      };
    });
    res.json(data);
  } catch (error) {
    console.error('Place detail error:', error);
    res.status(500).json({ error: 'Failed to load place' });
  }
});

module.exports = { companies, places };
