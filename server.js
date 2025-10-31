const express = require('express');
const app = express();
const placesRoute = require('./routes/places');
const ratingsRoute = require('./routes/rates');
const tripsRoute = require('./routes/trip');
const testRoute = require('./routes/test');
//const viewRoute = require('./routes/views');
//const milestonesRoute = require('./routes/milestones');
//const dataRoute = require('./routes/data');


app.use(express.json());
app.use('/places', placesRoute);
app.use('/ratings', ratingsRoute);
app.use('/trip-results', tripsRoute);
app.use('/test-db', testRoute);
//app.use('/views', viewRoute);
//app.use('/milestones', milestonesRoute);
//app.use(     '/data', dataRozzzute);  


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server good on port ${PORT}`));
