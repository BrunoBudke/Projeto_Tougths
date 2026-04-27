const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('thoughts', 'root', '', {
    host: 'localhost',
    dialect: 'mysql'
});

sequelize.authenticate()
    .then(() => console.log('Conexao com o banco de dados estabelecida com sucesso!'))
    .catch(error => console.error('Nao foi possivel conectar ao banco de dados', error));

module.exports = sequelize;
