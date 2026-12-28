const passport = require('passport')
const GitHubStrategy = require('passport-github2').Strategy
const User = require('./models/user')

// Guarda na sessão só o _id do usuário no Mongo
passport.serializeUser(function (user, done) {
    done(null, user._id.toString())
})

// A cada requisição, busca o usuário completo no banco a partir do _id
passport.deserializeUser(async function (id, done) {
    try {
        const user = await User.findById(id)
        // false invalida a sessão se o usuário não existir mais
        done(null, user || false)
    } catch (err) {
        done(err)
    }
})

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/github/callback"
  },
  async function (accessToken, refreshToken, profile, done) {
    try {
      const user = await User.findOrCreateGithub(profile)
      return done(null, user)
    } catch (err) {
      return done(err)
    }
  }
))

module.exports = passport
