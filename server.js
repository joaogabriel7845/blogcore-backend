import fastify from "fastify";
import cors from "@fastify/cors"
import cloudinary from 'cloudinary'
import multipart from '@fastify/multipart'
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { atualizarBio, atualizarFoto, atualizarNome, buscarUsuarioEmail, buscarUsuarioId, criarUsuario, deixarDeSeguir, estaSeguindo, quantSeguidores, quantSeguindo, seguirUsuario } from "./repositories/usuariosRepository.js";
import { atualizarPostagem, buscarComentariosPost, buscarPostagem, criarComentario, criarPostagens, curtirPostagem, deletarComentario, deletarPostagem, listarPostagens, listarPostagensUsuario } from "./repositories/postsRepository.js";
import { autenticar } from "./middlewares/auth.js";
import { postVerify } from "./middlewares/posts.js";
import { AuthService } from "./services/AuthService.js";
import { AuthController } from "./controllers/AuthController.js";



const server = fastify()

const authService = new AuthService();
const authController = new AuthController(authService);

cloudinary.v2.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
})

await server.register(cors, {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
})

await server.register(multipart, {
    limits: { fileSize: 5 * 1024 * 1024 }
})

server.get('/posts', {preHandler: autenticar}, async (req, res) => {
    const postagens = await listarPostagens(req.usuario.id)
    return res.send(postagens)
})

server.post('/posts', { preHandler: autenticar }, async (req, res) => {

    const {titulo, descricao} = req.body
    
    const postagem = await criarPostagens(titulo, descricao, req.usuario.id)

    res.status(201).send(postagem)
    
})

server.put('/posts/:id', { preHandler: [autenticar, postVerify] },async(req, res) => {

    const {id} = req.params
    const {titulo, descricao} = req.body
    
    await atualizarPostagem(titulo, descricao, id)
    res.status(204).send()
    
})

server.delete('/posts/:id', { preHandler: [autenticar, postVerify] }, async(req, res) => {
    
    const {id} = req.params    
    
    await deletarPostagem(id)
    res.status(204).send()
    
})

// Usuário

server.get('/perfil/:id', { preHandler: autenticar } ,async(req, res) => {

    const id = req.params.id

    const usuario = await buscarUsuarioId(id)
    const postsUser = await listarPostagensUsuario(id)

    const totalSeguidores = await quantSeguidores(id)
    const totalSeguindo = await quantSeguindo(id)

    const seguindo = await estaSeguindo(req.usuario.id, id)

    if(!usuario) {
        return res.status(404).send({ message: 'Usuário não encontrado' })
    }
    if(!postsUser) {
        return res.status(404).send({ message: 'Voce ainda não possui posts' })
    }
    
    return res.send({
        usuario, 
        postsUser,
        seguindo,
        totalSeguidores,
        totalSeguindo,
    })
    
})

server.put('/perfil/:id/bio', { preHandler: autenticar }, async(req, res) => {
    const id = req.params.id
    const { bio } = req.body

    if (Number(id) !== req.usuario.id) {
        return res.status(403).send({message: "Sem permissão"})
    }

    await atualizarBio(bio, id)

    return res.status(204).send()


})

server.put('/perfil/:id/foto', { preHandler: autenticar }, async(req, res) => {

    const id = req.params.id
    const foto = await req.file()
    const buffer = await foto.toBuffer()

    if (Number(id) !== req.usuario.id) {
        return res.status(403).send({message: "Sem permissão"})
    }
    
    const dataUri = `data:${foto.mimetype};base64,${buffer.toString('base64')}`
    const resultado = await cloudinary.v2.uploader.upload(dataUri)
    
    await atualizarFoto(resultado.secure_url, id)
    
    res.status(200).send({ foto_url: resultado.secure_url })
    
})

server.put('/perfil/:id/nome', {preHandler: autenticar}, async(req, res) => {
    const id = req.params.id
    const { nome } = req.body
    
    if (Number(id) !== req.usuario.id) {
        return res.status(403).send({message: "Sem permissão"})
    }

    if (!nome || nome.trim().length < 2) {
        return res.status(400).send({ message: "Nome inválido" })
    }
    
    try {
        await atualizarNome(nome, id)
        return res.status(204).send()
    } catch (error) {
        return res.status(500).send({ message: "Erro ao atualizar nome" })
    }

})

// Relações Usuário

server.post('/usuarios/:id/seguir', {preHandler: autenticar}, async(req, res) => {
    const id = req.params.id

    await seguirUsuario(req.usuario.id, id)

    res.status(200).send()
})

server.delete('/usuarios/:id/seguir', {preHandler: autenticar}, async(req, res) => {
    const idUserFollow = req.params.id

    if(req.usuario.id === idUserFollow) {
        return res.status(400).send({ message: 'Você não pode deixar de seguir a si mesmo' })
    }

    await deixarDeSeguir(req.usuario.id, idUserFollow)

    return res.status(204).send()

})

// Reações
server.post('/posts/:postId/curtidas', {preHandler: autenticar}, async(req, res) => {
    const postId = req.params.postId

    await curtirPostagem(postId, req.usuario.id)

    return res.status(200).send()

} )

// Comentarios
server.get('/posts/:postId/comentarios', {preHandler: autenticar}, async(req, res) => {
    const postId = req.params.postId

    const verificarPost = await buscarPostagem(postId)

    if(!verificarPost) {
        return res.status(404).send()
    }

    const comentarios = await buscarComentariosPost(postId)

    return res.send({
        comentarios
    })

})

server.post('/posts/:postId/comentarios', {preHandler: autenticar}, async(req, res) => {
    const postId = req.params.postId
    const { conteudo } = req.body

    const verificarPost = await buscarPostagem(postId)

    if(!verificarPost) {
        return res.status(404).send()
    }

    if(conteudo.trim() === "") {
       return res.status(400).send()
    }

    await criarComentario(req.usuario.id, postId, conteudo)

    res.status(200).send()
})

server.delete('/posts/:postId/comentarios/:commentId', {preHandler: autenticar}, async(req, res) => {

    const postId = req.params.postId
    const commentId = req.params.commentId

    const verificarPost = await buscarPostagem(postId)

    if(!verificarPost) {
        return res.status(404).send()
    }

    const removido = await deletarComentario(commentId, postId, req.usuario.id, verificarPost.usuario_id)

    if (!removido) return res.status(404).send()

    return res.status(204).send()

})


// Registro, Login e Validação

server.post('/register', async(req, res) => authController.register(req, res))

server.post('/login', async(req, res) => authController.login(req, res))

server.get('/validate-token', async(req, res) => authController.validateToken(req, res))


if (!process.env.VERCEL) {
  server.listen({
    port: process.env.PORT || 3333,
    host: '0.0.0.0'
  }, (err, address) => {
    if (err) {
      console.error(err)
      process.exit(1)
    }
    console.log(`Servidor rodando em ${address}`)
  })
}

export default server;