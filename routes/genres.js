const express = require('express');
const { ObjectId } = require('mongodb');
const { getDb } = require('../db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const db = await getDb();
    const genres = await db.collection('genres').aggregate([
      {
        $lookup: {
          from: 'movies',
          localField: '_id',
          foreignField: 'genres._id',
          as: 'movies'
        }
      },
      { $addFields: { movie_count: { $size: '$movies' } } },
      { $project: { movies: 0 } },
      { $sort: { name: 1 } }
    ]).toArray();
    res.render('genres/index', { genres });
  } catch (e) { next(e); }
});

router.get('/new', (req, res) => res.render('genres/new'));

router.post('/', async (req, res, next) => {
  try {
    const db = await getDb();
    const name = (req.body.name || '').trim();
    if (!name) return res.redirect('/genres/new');
    await db.collection('genres').insertOne({ name });
    res.redirect('/genres');
  } catch (e) { next(e); }
});

router.get('/:id/edit', async (req, res, next) => {
  try {
    const db = await getDb();
    const genre = await db.collection('genres').findOne({ _id: new ObjectId(req.params.id) });
    if (!genre) return res.status(404).render('error', { message: 'Genre not found' });
    res.render('genres/edit', { genre });
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const _id = new ObjectId(req.params.id);
    const name = (req.body.name || '').trim();
    await db.collection('genres').updateOne({ _id }, { $set: { name } });
    await db.collection('movies').updateMany(
      { 'genres._id': _id },
      { $set: { 'genres.$.name': name } }
    );
    res.redirect('/genres');
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const db = await getDb();
    const _id = new ObjectId(req.params.id);
    const used = await db.collection('movies').countDocuments({ 'genres._id': _id });
    if (used > 0) {
      return res.status(400).render('error', {
        message: `No se puede borrar: ${used} película(s) usan este género. Quítalo de las películas primero.`
      });
    }
    await db.collection('genres').deleteOne({ _id });
    res.redirect('/genres');
  } catch (e) { next(e); }
});

module.exports = router;
