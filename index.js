const express = require('express');
const exphbs = require('express-handlebars');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const flash = require('express-flash');

const app = express();

const conn = require('./db/conn');

// Models //

const Tought = require('./models/Tought');
const User = require('./models/user');

//

// Importar Routes //
const ToughtsRoutes = require('./routes/toughtsRoutes');
const Authroutes = require('./routes/authRoutes')

//

// importar Controller //
const ToughtController = require('./Controllers/ToughtController')




// Template Engine
app.engine('handlebars', exphbs());
app.set('view engine', 'handlebars');



// receber Resposta do Body
app.use(
    express.urlencoded({
        extended: true
    })
);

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
            expires: new Date(Date.now9()+ 3600000),
            httpOnly: true,
        }
    }),
)

// flash messages(status do sistema) //
app.use(flash());
//


// Public Folder
app.use(express.static('public'));
//

// Set Session to Response

app.use((req, res, next) => {
    if (req.session.userid) {
        res.locals.session = req.session;
    }
    next();

})
//

// Rotas
app.use('/toughts', ToughtsRoutes);
app.use('/', Authroutes);
app.get('/',ToughtController.showToughts);
//





const conn = require('./db/conn');
const { FORCE } = require('sequelize/lib/index-hints');
const ToughtController = require('./Controllers/ToughtController');

conn
//.sync({force: true}) < -- Forçar a recriação das tabelas (só usar em desenvolvimento) //
.sync()
.then(() => {
    app.listen(3000);
})
.catch((err) => {
    console.log('Erro ao conectar com o banco de dados: ' + err);
});