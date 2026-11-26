import { buscarPostagem } from "../repositories/postsRepository.js"

export async function postVerify(req, res) {
    const postId = req.params.id

    const post = await buscarPostagem(postId)

    if(!post) {
        return res.status(404).send({ message: 'Post não encontrado' })
    }

    if(post.usuario_id !== req.usuario.id) {
        return res.status(403).send({ message: 'Sem permissão' })
    }
}