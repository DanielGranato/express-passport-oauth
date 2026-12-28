const User = require('../models/user')
const bcrypt = require('bcrypt')

exports.showIndex = (req, res, next) => {
    res.render('index')
}

exports.showPageSignUp = (req, res, next) => {
    res.render('signup')
}

exports.showMembersPage = (req, res) => {
    res.render('members')
}

exports.get404Page = (req, res, next) => {
    res.status(404).render('404')
}

exports.signup = async (req, res, next) => {
    const {username, email, password} = req.body
    try {
        const existingUser = await User.findByEmail(email)
        if (existingUser) {
            return res.render('signup', { error: 'Este email já está cadastrado' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = new User(username, email, hashedPassword)
        await user.save()
        res.redirect('/')
    } catch (err) {
        console.log(err);
        res.render('signup', { error: 'Não foi possível criar a conta. Tente novamente.' })
    }
}

exports.login = async(req, res, next) => {
    const {email, password} = req.body
    
    try {
        const user = await User.findOne(email, password)
        if (user) {
            // Gera um novo ID de sessão no login para evitar session fixation
            req.session.regenerate(err => {
                if (err) return next(err)
                req.session.user = { id: user._id, username: user.username, email: user.email }
                req.session.save(err => {
                    if (err) return next(err)
                    res.redirect('/members')
                })
            })
        } else {
            res.render('index', { error: 'Email ou senha inválidos' })
        }
    } catch (err) {
        console.log(err)
        res.render('index')
    }
}

exports.checkAuth = (req, res, next) => {
    if (req.session && req.session.user || req.isAuthenticated()) {
        next()
    } else {
        res.redirect('/')
    }
}

exports.logout = (req, res, next) => {
    req.session.destroy(err => {
        if (err) {
            console.log(err);
        }
        res.redirect('/')
    })
}