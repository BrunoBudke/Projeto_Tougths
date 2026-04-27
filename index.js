const express = require('express');
const { engine } = require('express-handlebars'); // FIX: era "const exphbs = require('express-handlebars')"
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const flash = require('express-flash');

const app = express();

const conn = require('./db/conn');

// Models //
const Tought = require('./models/Tought');
const User = require('./models/user');

// rotas //
const ToughtsRoutes = require('./routes/toughtsRoutes');
const Authroutes = require('./routes/authRoutes');


const ToughtController = require('./Controllers/ToughtController');

// Template Engine
app.engine('handlebars', engine()); 
app.set('view engine', 'handlebars');



// receber Resposta do Body
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session Middleware
app.use(
    session({
        name: 'session',
        secret: 'nosso_secret',
        resave: false,
        saveUninitialized: false,
        store: new FileStore({
            logFn: function () {},
            path: require('path').join(require('os').tmpdir(), 'sessions'),
        }),
        cookie: {
            secure: false,
            maxAge: 3600000,
            expires: new Date(Date.now() + 3600000),
            httpOnly: true,
        }
    }),
);

app.use(flash());
app.use(express.static('public'));

app.use((req, res, next) => {
    if (req.session.userid) {
        res.locals.session = req.session;
    }
    next();
});

// Rotas
app.use('/toughts', ToughtsRoutes);
app.use('/', Authroutes);
app.get('/', ToughtController.showToughts);

const port = process.env.PORT || 3000;

conn
    .sync()
    .then(() => {
        const server = app.listen(port, () => {
            console.log(`Servidor rodando na porta ${port}`);
        });

        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`Porta ${port} já está em uso. Pare o processo que está usando esta porta ou use outra porta.`);
            } else {
                console.error('Erro no servidor:', err);
            }
        });
    })
    .catch((err) => {
        console.log('Erro ao conectar com o banco de dados: ' + err);
    });
