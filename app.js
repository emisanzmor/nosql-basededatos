const express = require('express');
const path = require('path');
const methodOverride = require('method-override');

const moviesRouter = require('./routes/movies');
const genresRouter = require('./routes/genres');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => res.redirect('/movies'));
app.use('/movies', moviesRouter);
app.use('/genres', genresRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { message: err.message });
});

const port = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(port, () => console.log(`http://localhost:${port}`));
}

module.exports = app;
