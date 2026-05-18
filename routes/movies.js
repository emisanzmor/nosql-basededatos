const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const db = await getDb();
    const q = (req.query.q || '').trim();
    const genre = (req.query.genre || '').trim();
    const filter = {};
    if (q) filter.title = { $regex: q, $options: 'i' };
    if (genre) filter['genres.name'] = genre;

    const movies = await db.collection('movies').find(filter).sort({ year: -1 }).toArray();
    const genres = await db.collection('genres').find().sort({ name: 1 }).toArray();
    res.render('movies/index', { movies, genres, q, genre });
  } catch (e) { next(e); }
});

router.get('/new', async (req, res, next) => {
  try {
    const db = await getDb();
    const genres = await db.collection('genres').find().sort({ name: 1 }).toArray();
    res.render('movies/new', { genres });
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const db = await getDb();
    const doc = await buildMovieDoc(db, req.body);
    await db.collection('movies').insertOne(doc);
    res.redirect('/movies');
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const movie = await db.collection('movies').findOne({ _id: new ObjectId(req.params.id) });
    if (!movie) return res.status(404).render('error', { message: 'Movie not found' });
    res.render('movies/show', { movie });
  } catch (e) { next(e); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const db = await getDb();
    const movie = await db.collection('movies').findOne({ _id: new ObjectId(req.params.id) });
    const genres = await db.collection('genres').find().sort({ name: 1 }).toArray();
    if (!movie) return res.status(404).render('error', { message: 'Movie not found' });
    res.render('movies/edit', { movie, genres });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const doc = await buildMovieDoc(db, req.body);
    await db.collection('movies').updateOne({ _id: new ObjectId(req.params.id) }, { $set: doc });
    res.redirect(`/movies/${req.params.id}`);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    await db.collection('movies').deleteOne({ _id: new ObjectId(req.params.id) });
    res.redirect('/movies');
  } catch (e) { next(e); }
});

async function buildMovieDoc(db, body) {
  const genreIds = [].concat(body.genres || []).filter(Boolean).map(id => new ObjectId(id));
  const genres = genreIds.length
    ? await db.collection('genres').find({ _id: { $in: genreIds } }).toArray()
    : [];
  const cast = (body.cast || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  return {
    title: body.title,
    year: body.year ? Number(body.year) : null,
    runtime: body.runtime || null,
    summary: body.summary || '',
    list_price: body.list_price ? Number(body.list_price) : null,
    genres: genres.map(g => ({ _id: g._id, name: g.name })),
    cast,
    updated_at: new Date()
  };
}

module.exports = router;
