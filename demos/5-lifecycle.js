import express from 'express';

const app = express();

app.use((req, res, next) => {
    console.log('1. Application-level middleware');
    next();
});

const router = express.Router();
router.use((req, res, next) => {
    console.log('2. Router-level middleware');
    next();
});

const checkSomething = (req, res, next) => {
    console.log('3. Route middleware');
    next();
};

router.get('/hello', checkSomething, (req, res) => {
    console.log('4. Route handler → gửi response');
    res.send('Hello');
});

app.use('/demo', router);

app.listen(3001, () => console.log('Thử: http://localhost:3001/demo/hello'));
