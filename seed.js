/* eslint-disable */
const { MongoClient, ObjectId } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || 'moviestream';

if (!uri) {
  console.error('Falta MONGODB_URI en .env');
  process.exit(1);
}

const GENRE_NAMES = [
  'Action','Adventure','Animation','Biography','Comedy','Crime','Documentary',
  'Drama','Family','Fantasy','Film-Noir','History','Horror','Lifestyle','Musical',
  'Mystery','News','Reality-TV','Romance','Sci-Fi','Sport','Thriller','War','Western','Unknown'
];

const MOVIES = [
  { title: 'Avengers: Endgame', year: 2019, runtime: 181, list_price: 19.99, summary: 'After Thanos wipes out half of all life, the remaining Avengers assemble for one final stand.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Robert Downey Jr.','Chris Evans','Mark Ruffalo','Chris Hemsworth','Scarlett Johansson','Jeremy Renner'], studios: ['Marvel Studios','Walt Disney Pictures'] },
  { title: 'Suicide Squad', year: 2016, runtime: 123, list_price: 9.99, summary: 'A secret government agency recruits imprisoned supervillains to execute dangerous black ops missions.', genres: ['Action','Adventure','Fantasy'], cast: ['Will Smith','Margot Robbie','Jared Leto','Viola Davis'], studios: ['Warner Bros.','DC Films'] },
  { title: 'Interstellar', year: 2014, runtime: 169, list_price: 14.99, summary: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.', genres: ['Adventure','Drama','Sci-Fi'], cast: ['Matthew McConaughey','Anne Hathaway','Jessica Chastain','Michael Caine'], studios: ['Paramount Pictures','Warner Bros.'] },
  { title: 'Avatar', year: 2009, runtime: 162, list_price: 12.99, summary: 'A paraplegic marine dispatched to the moon Pandora becomes torn between following orders and protecting an alien civilization.', genres: ['Action','Adventure','Fantasy','Sci-Fi'], cast: ['Sam Worthington','Zoe Saldana','Sigourney Weaver','Stephen Lang'], studios: ['20th Century Fox','Lightstorm Entertainment'] },
  { title: 'Furious 7', year: 2015, runtime: 137, list_price: 11.99, summary: 'Deckard Shaw seeks revenge against Dominic Toretto and his family for his comatose brother.', genres: ['Action','Crime','Thriller'], cast: ['Vin Diesel','Paul Walker','Dwayne Johnson','Jason Statham'], studios: ['Universal Pictures'] },
  { title: 'The Avengers', year: 2012, runtime: 143, list_price: 9.99, summary: 'Earth\'s mightiest heroes must come together to stop Loki and his alien army.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Robert Downey Jr.','Chris Evans','Mark Ruffalo','Chris Hemsworth','Scarlett Johansson'], studios: ['Marvel Studios'] },
  { title: 'Spider-Man: Far from Home', year: 2019, runtime: 129, list_price: 14.99, summary: 'Peter Parker\'s European vacation is interrupted when Nick Fury recruits him to face the Elementals.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Tom Holland','Samuel L. Jackson','Jake Gyllenhaal','Zendaya'], studios: ['Marvel Studios','Sony Pictures'] },
  { title: 'Black Panther', year: 2018, runtime: 134, list_price: 12.99, summary: 'T\'Challa returns home to Wakanda to take his place as king, but a powerful enemy threatens his throne.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Chadwick Boseman','Michael B. Jordan','Lupita Nyong\'o','Danai Gurira'], studios: ['Marvel Studios'] },
  { title: 'Avengers: Infinity War', year: 2018, runtime: 149, list_price: 16.99, summary: 'The Avengers must stop Thanos from collecting all six Infinity Stones.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Robert Downey Jr.','Chris Hemsworth','Mark Ruffalo','Chris Evans','Josh Brolin'], studios: ['Marvel Studios'] },
  { title: 'Spider-Man: Homecoming', year: 2017, runtime: 133, list_price: 11.99, summary: 'Peter Parker balances his life as a high school student with being Spider-Man under Tony Stark\'s mentorship.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Tom Holland','Michael Keaton','Robert Downey Jr.','Marisa Tomei'], studios: ['Marvel Studios','Sony Pictures'] },
  { title: 'Thor: Ragnarok', year: 2017, runtime: 130, list_price: 11.99, summary: 'Thor must escape an alien planet to save Asgard from the ruthless Hela.', genres: ['Action','Adventure','Comedy','Fantasy'], cast: ['Chris Hemsworth','Tom Hiddleston','Cate Blanchett','Mark Ruffalo'], studios: ['Marvel Studios'] },
  { title: 'Captain America: Civil War', year: 2016, runtime: 147, list_price: 11.99, summary: 'Political pressure leads to a rift between the Avengers when a new framework for accountability is proposed.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Chris Evans','Robert Downey Jr.','Scarlett Johansson','Sebastian Stan'], studios: ['Marvel Studios'] },
  { title: 'Aquaman', year: 2018, runtime: 143, list_price: 10.99, summary: 'Arthur Curry, heir to the underwater kingdom of Atlantis, must step forward to lead his people.', genres: ['Action','Adventure','Fantasy'], cast: ['Jason Momoa','Amber Heard','Willem Dafoe','Patrick Wilson'], studios: ['Warner Bros.','DC Films'] },
  { title: 'Captain Marvel', year: 2019, runtime: 123, list_price: 12.99, summary: 'Carol Danvers becomes one of the universe\'s most powerful heroes amid a galactic war.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Brie Larson','Samuel L. Jackson','Ben Mendelsohn','Jude Law'], studios: ['Marvel Studios'] },
  { title: 'Guardians of the Galaxy', year: 2014, runtime: 121, list_price: 9.99, summary: 'A group of intergalactic criminals must work together to stop a fanatical warrior.', genres: ['Action','Adventure','Comedy','Sci-Fi'], cast: ['Chris Pratt','Zoe Saldana','Dave Bautista','Bradley Cooper','Vin Diesel'], studios: ['Marvel Studios'] },
  { title: 'Call Me by Your Name', year: 2017, runtime: 132, list_price: 8.99, summary: 'In 1980s Italy, a 17-year-old develops a romance with his father\'s assistant.', genres: ['Drama','Romance'], cast: ['Timothée Chalamet','Armie Hammer','Michael Stuhlbarg'], studios: ['Sony Pictures Classics'] },
  { title: 'Gladiator', year: 2000, runtime: 155, list_price: 8.99, summary: 'A former Roman general sets out to exact vengeance against the emperor who murdered his family.', genres: ['Action','Adventure','Drama'], cast: ['Russell Crowe','Joaquin Phoenix','Connie Nielsen'], studios: ['DreamWorks','Universal Pictures'] },
  { title: 'Fast Five', year: 2011, runtime: 130, list_price: 9.99, summary: 'Dominic Toretto and his crew plan a massive heist in Rio de Janeiro.', genres: ['Action','Crime','Thriller'], cast: ['Vin Diesel','Paul Walker','Dwayne Johnson','Jordana Brewster'], studios: ['Universal Pictures'] },
  { title: 'Fast & Furious 6', year: 2013, runtime: 130, list_price: 9.99, summary: 'Hobbs enlists Toretto\'s crew to take down a mercenary organization.', genres: ['Action','Crime','Thriller'], cast: ['Vin Diesel','Paul Walker','Dwayne Johnson','Michelle Rodriguez'], studios: ['Universal Pictures'] },
  { title: 'Inception', year: 2010, runtime: 148, list_price: 12.99, summary: 'A thief who steals corporate secrets through dream-sharing technology is given a chance at redemption.', genres: ['Action','Adventure','Sci-Fi','Thriller'], cast: ['Leonardo DiCaprio','Joseph Gordon-Levitt','Ellen Page','Tom Hardy'], studios: ['Warner Bros.','Legendary Pictures'] },
  { title: 'The Dark Knight', year: 2008, runtime: 152, list_price: 10.99, summary: 'Batman faces the Joker, a criminal mastermind unleashing chaos on Gotham.', genres: ['Action','Crime','Drama','Thriller'], cast: ['Christian Bale','Heath Ledger','Aaron Eckhart','Michael Caine'], studios: ['Warner Bros.','Legendary Pictures'] },
  { title: 'Harry Potter and the Philosopher\'s Stone', year: 2001, runtime: 152, list_price: 9.99, summary: 'An orphaned boy discovers he is a wizard and attends Hogwarts School of Witchcraft and Wizardry.', genres: ['Adventure','Family','Fantasy'], cast: ['Daniel Radcliffe','Emma Watson','Rupert Grint','Alan Rickman'], studios: ['Warner Bros.'] },
  { title: 'Star Wars: Episode IX - The Rise of Skywalker', year: 2019, runtime: 142, list_price: 14.99, summary: 'The surviving Resistance faces the First Order in the final chapter of the Skywalker saga.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Daisy Ridley','Adam Driver','John Boyega','Oscar Isaac'], studios: ['Lucasfilm','Walt Disney Pictures'] },
  { title: 'Fantastic Beasts and Where to Find Them', year: 2016, runtime: 133, list_price: 10.99, summary: 'A magizoologist arrives in 1920s New York with a case full of magical creatures.', genres: ['Adventure','Family','Fantasy'], cast: ['Eddie Redmayne','Katherine Waterston','Dan Fogler','Colin Farrell'], studios: ['Warner Bros.'] },
  { title: 'Jurassic World', year: 2015, runtime: 124, list_price: 11.99, summary: 'A new theme park built on the original Jurassic Park site faces disaster when a genetically modified dinosaur escapes.', genres: ['Action','Adventure','Sci-Fi'], cast: ['Chris Pratt','Bryce Dallas Howard','Vincent D\'Onofrio','Irrfan Khan'], studios: ['Universal Pictures','Amblin Entertainment'] }
];

const ACTORS = [
  { name: 'Robert Downey Jr.', born: 1965, bio: 'American actor known for playing Tony Stark / Iron Man in the MCU.' },
  { name: 'Chris Evans', born: 1981, bio: 'American actor best known as Captain America in the Marvel Cinematic Universe.' },
  { name: 'Scarlett Johansson', born: 1984, bio: 'American actress and one of the highest-paid actresses worldwide.' },
  { name: 'Chris Hemsworth', born: 1983, bio: 'Australian actor who plays Thor in the MCU.' },
  { name: 'Tom Holland', born: 1996, bio: 'English actor who portrays Spider-Man in the MCU.' },
  { name: 'Leonardo DiCaprio', born: 1974, bio: 'Academy Award-winning American actor and producer.' },
  { name: 'Vin Diesel', born: 1967, bio: 'American actor and producer, star of the Fast & Furious franchise.' },
  { name: 'Paul Walker', born: 1973, bio: 'American actor best known for his role in the Fast & Furious franchise.' },
  { name: 'Dwayne Johnson', born: 1972, bio: 'American actor, producer, and former professional wrestler.' },
  { name: 'Chadwick Boseman', born: 1976, bio: 'American actor known for portraying T\'Challa / Black Panther.' },
  { name: 'Margot Robbie', born: 1990, bio: 'Australian actress and producer, known for Harley Quinn.' },
  { name: 'Daniel Radcliffe', born: 1989, bio: 'English actor best known for playing Harry Potter.' },
  { name: 'Emma Watson', born: 1990, bio: 'English actress known for playing Hermione Granger.' },
  { name: 'Christian Bale', born: 1974, bio: 'Welsh-English actor known for his role as Batman in The Dark Knight trilogy.' },
  { name: 'Heath Ledger', born: 1979, bio: 'Australian actor; posthumously won the Oscar for portraying the Joker.' }
];

const USERS = [
  { name: 'Ana García', email: 'ana@example.com', segment: 'premium' },
  { name: 'Luis Pérez', email: 'luis@example.com', segment: 'standard' },
  { name: 'María Rodríguez', email: 'maria@example.com', segment: 'premium' },
  { name: 'Carlos Sánchez', email: 'carlos@example.com', segment: 'standard' },
  { name: 'Sofía Martínez', email: 'sofia@example.com', segment: 'free' },
  { name: 'Diego Hernández', email: 'diego@example.com', segment: 'premium' },
  { name: 'Valentina López', email: 'valentina@example.com', segment: 'standard' },
  { name: 'Mateo Torres', email: 'mateo@example.com', segment: 'premium' },
  { name: 'Camila Ramírez', email: 'camila@example.com', segment: 'free' },
  { name: 'Sebastián Flores', email: 'sebastian@example.com', segment: 'standard' },
  { name: 'Isabella Cruz', email: 'isabella@example.com', segment: 'premium' },
  { name: 'Nicolás Vargas', email: 'nicolas@example.com', segment: 'standard' },
  { name: 'Lucía Morales', email: 'lucia@example.com', segment: 'premium' },
  { name: 'Daniel Ortega', email: 'daniel@example.com', segment: 'free' },
  { name: 'Renata Castro', email: 'renata@example.com', segment: 'standard' }
];

function pickN(arr, n) {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
  }
  return out;
}

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  console.log('Limpiando colecciones...');
  await Promise.all([
    db.collection('genres').deleteMany({}),
    db.collection('movies').deleteMany({}),
    db.collection('actors').deleteMany({}),
    db.collection('users').deleteMany({})
  ]);

  console.log('Insertando géneros...');
  const genreDocs = GENRE_NAMES.map(name => ({ _id: new ObjectId(), name }));
  await db.collection('genres').insertMany(genreDocs);
  const genreByName = Object.fromEntries(genreDocs.map(g => [g.name, g]));

  console.log('Insertando películas...');
  const movieDocs = MOVIES.map(m => ({
    _id: new ObjectId(),
    title: m.title,
    year: m.year,
    runtime: m.runtime,
    list_price: m.list_price,
    summary: m.summary,
    genres: m.genres.map(name => ({ _id: genreByName[name]._id, name })),
    cast: m.cast,
    studios: m.studios,
    created_at: new Date(),
    updated_at: new Date()
  }));
  await db.collection('movies').insertMany(movieDocs);

  console.log('Insertando actores...');
  const actorDocs = ACTORS.map(a => ({ _id: new ObjectId(), ...a }));
  await db.collection('actors').insertMany(actorDocs);

  console.log('Insertando usuarios con historial...');
  const userDocs = USERS.map(u => {
    const watched = pickN(movieDocs, 3 + Math.floor(Math.random() * 5));
    return {
      _id: new ObjectId(),
      name: u.name,
      email: u.email,
      segment: u.segment,
      created_at: new Date(),
      watch_history: watched.map(m => ({
        movie_id: m._id,
        title: m.title,
        rating: 1 + Math.floor(Math.random() * 5),
        viewed_at: new Date(Date.now() - Math.floor(Math.random() * 90) * 86400000)
      }))
    };
  });
  await db.collection('users').insertMany(userDocs);

  console.log('Creando índices...');
  await db.collection('movies').createIndex({ title: 'text', summary: 'text' });
  await db.collection('movies').createIndex({ 'genres._id': 1 });
  await db.collection('movies').createIndex({ 'genres.name': 1 });
  await db.collection('genres').createIndex({ name: 1 }, { unique: true });
  await db.collection('users').createIndex({ email: 1 }, { unique: true });

  console.log(`Listo: ${genreDocs.length} géneros, ${movieDocs.length} películas, ${actorDocs.length} actores, ${userDocs.length} usuarios.`);
  await client.close();
}

main().catch(err => { console.error(err); process.exit(1); });
