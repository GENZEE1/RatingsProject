const express = require('express');
const app = express();
const placesRoute = require('./routes/places');
const ratingsRoute = require('./routes/rates');
const tripsRoute = require('./routes/trip');
const testRoute = require('./routes/test');

app.use(express.json());
app.use('/places', placesRoute);
app.use('/ratings', ratingsRoute);
app.use('/trip-results', tripsRoute);
app.use('/test-db', testRoute);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
