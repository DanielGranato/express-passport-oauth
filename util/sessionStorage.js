const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);

const sessionStore = new MongoDBStore(
{
    uri: process.env.MONGO_URI,
    databaseName: 'test',
    collection: 'sessions'
})

sessionStore.on('error', (erro) => console.log('Erro na sessão:', erro))

module.exports = sessionStore