const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors')
require('dotenv').config();

const app = express();
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

//routes 

app.use('/api/auth' ,require('./routes/auth'))
app.use('/api/check' , require('./routes/check'))
app.use('/api/progress' , require('./routes/progress'))
app.get('/' , (_,res) =>  res.json({status : 'API is working fine'}))


//mongoose connection

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ DB connected');
    app.listen(process.env.PORT, () =>
      console.log(`✅ Server on port ${process.env.PORT}`)
    );
  }).catch(e => console.error(e));