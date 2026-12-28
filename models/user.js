const { ObjectId } = require('mongodb')
const getDb = require('../util/database').getDb
const bcrypt = require('bcrypt')

class User {
    constructor(username, email, password) {
        this.username = username
        this.email = email
        this.password = password
    }

    async save() {
        const db = getDb()
        return db.collection('users').insertOne(this)
    }

    static async findByEmail(email) {
        const db = getDb()
        return db.collection('users').findOne({email: email})
    }

    static async findOne(email, password) {
        const db = getDb()
        const user = await db.collection('users').findOne({email: email})
        // Usuários que entraram pelo GitHub não têm senha local
        if (!user || !user.password) {
            return null
        }

        const passwordMatch = await bcrypt.compare(password, user.password)
        if (passwordMatch) {
            return user
        } else {
            return null
        }
    }

    static async findById(id) {
        if (!ObjectId.isValid(id)) {
            return null
        }
        const db = getDb()
        return db.collection('users').findOne({ _id: new ObjectId(id) })
    }

    // Busca o usuário pelo id do GitHub; se não existir, cria.
    // Feito numa única operação (upsert) para não duplicar em logins simultâneos.
    static async findOrCreateGithub(profile) {
        const db = getDb()
        const newUser = {
            githubId: profile.id,
            username: profile.displayName || profile.username,
            createdAt: new Date()
        }
        const email = profile.emails && profile.emails[0] && profile.emails[0].value
        if (email) {
            newUser.email = email
        }

        return db.collection('users').findOneAndUpdate(
            { githubId: profile.id },
            { $setOnInsert: newUser },
            { upsert: true, returnDocument: 'after' }
        )
    }
}

module.exports = User