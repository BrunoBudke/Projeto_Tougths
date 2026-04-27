const { where, Op } = require('sequelize');
const Tought = require('../models/Tought');
const User = require('../models/user');

const { op } = require('sequelize')

module.exports = class ToughtController {
    static async showToughts(req, res) {
        let search = ''

        if (req.query.search) {
            search = req.query.search
        }

        let order = 'DESC'

        if(req.query.order === 'old') {         /*^ Filtragem para mostrar os mais novos primeiro*/
            order = 'ASC'
        }else {
            order = 'DESC'
        }



        const toughtsData = await Tought.findAll({
            include: User,
            where: {
                title: {[Op.like]: `%${search}%`}
            },
            order: [['createdAt',order]]
        })

        const toughts = toughtsData.map((result) => result.get({ plain: true }))

        let toughtsQty = toughts.length

        if (toughtsQty === 0) {
            toughtsQty = false     /* Id 0 */
        }


        res.render('toughts/home', {toughts, search, toughtsQty});
    }

    static async dashboard(req, res) {
        const userId = req.session.userid

        try {
            const user = await User.findOne({
                where: {
                    id: userId,
                },
                include: Tought,
            })

            if(!user) {
                res.redirect('/login')
                return
            }

            const toughts = user.Toughts ? user.Toughts.map((tought) => tought.dataValues) : []
            
            const emptyToughts = toughts.length === 0
            
            console.log('Usuário:', user.dataValues)
            console.log('Pensamentos encontrados:', toughts)

            res.render('toughts/dashboard', { toughts, emptyToughts })
        } catch(error) {
            console.log('Erro ao carregar dashboard:', error)
            req.flash('message', 'Erro ao carregar dashboard')
            res.redirect('/')
        }
    }

    static createTought(req, res) {
        res.render('toughts/create');
    }

    static async createToughtSave(req, res) {
        
        if(!req.body.title || req.body.title.trim() === '') {
            req.flash('message', 'Por favor, preencha o título do pensamento')
            res.redirect('/toughts/add')
            return
        }

        const tought = {
            title: req.body.title,
            UserId: req.session.userid
        }

        try {
            const novoTought = await Tought.create(tought)
            console.log('Pensamento criado:', novoTought)

            req.flash('message', 'Pensamento criado com sucesso!')

            res.redirect('/toughts/dashboard')
        } catch(error) {
            console.log('Erro ao criar pensamento: ', error)
            req.flash('message', 'Erro ao criar pensamento: ' + error.message)
            res.redirect('/toughts/add')
        }
    }

    static async removeTought(req, res) {

        const id = req.body.id
        const UserId = req.session.userid

        try {
            await Tought.destroy({where: {id: id, UserId: UserId}})

            req.flash('message', 'Pensamento removido com sucesso')
            res.redirect('/toughts/dashboard')
            return
        } catch (error) {
            console.log('Aconteceu um erro ao remover pensamento:', error)
            req.flash('message', 'Erro ao remover pensamento')
            res.redirect('/toughts/dashboard')
        }
    }

    static async updateTought(req, res) {
        
        const id = req.params.id
        const UserId = req.session.userid

        try {
            const tought = await Tought.findOne({where: {id: id, UserId: UserId}, raw: true})

            if (!tought) {
                req.flash('message', 'Pensamento não encontrado ou você não tem permissão para editá-lo')
                res.redirect('/toughts/dashboard')
                return
            }

            res.render('toughts/edit', { tought })
        } catch (error) {
            console.log('Erro ao carregar pensamento para edição:', error)
            req.flash('message', 'Erro ao carregar pensamento para edição')
            res.redirect('/toughts/dashboard')
        }
    }

    static async updateToughtSave(req, res) {
        
        const { id } = req.params
        const { title } = req.body
        const UserId = req.session.userid

        if(!title || title.trim() === '') {
            req.flash('message', 'Por favor, preencha o título do pensamento')
            res.redirect(`/toughts/edit/${id}`)
            return
        }

        try {
            const [affectedRows] = await Tought.update({ title: title }, { where: { id: id, UserId: UserId } })

            if (affectedRows === 0) {
                req.flash('message', 'Pensamento não encontrado ou você não tem permissão para editá-lo')
                res.redirect('/toughts/dashboard')
                return
            }

            req.flash('message', 'Pensamento atualizado com sucesso!')
            res.redirect('/toughts/dashboard')
        } catch(error) {
            console.log('Erro ao atualizar pensamento: ', error)
            req.flash('message', 'Erro ao atualizar pensamento: ' + error.message)
            res.redirect(`/toughts/edit/${id}`)
        }
    }

}

