import client from "../db.js"


export async function listarPostagens(usuarioId) {
    const response = await client.query('SELECT posts.id, posts.titulo, posts.descricao, posts.data_criacao, posts.usuario_id, usuarios.nome, usuarios.foto_url, (SELECT COUNT(*) as total_comentarios FROM comentarios WHERE post_id = posts.id), (SELECT COUNT(*) as total_curtidas FROM reacoes WHERE post_id = posts.id AND curtiu = TRUE), EXISTS (SELECT 1 FROM reacoes WHERE reacoes.post_id = posts.id AND reacoes.usuario_id = $1 AND reacoes.curtiu = TRUE) as usuario_curtiu FROM posts JOIN usuarios ON posts.usuario_id = usuarios.id',
        [usuarioId]
    )
    return response.rows
}

export async function listarPostagensUsuario(id) {
    const response = await client.query('SELECT * FROM posts WHERE usuario_id = $1',
        [id]
    )

    return response.rows
}

export async function criarPostagens(titulo, descricao, usuarioId) {
    const response = await client.query('INSERT INTO posts(titulo, descricao, usuario_id) VALUES($1, $2, $3)',
        [titulo, descricao, usuarioId]
    )

    return response.rows
}

export async function buscarPostagem(id) {
    const response = await client.query('SELECT usuario_id FROM posts WHERE id = $1', [id])

    return response.rows[0]

}

export async function atualizarPostagem(titulo, descricao, usuarioId) {
    await client.query('UPDATE posts SET titulo = $1, descricao = $2 WHERE id = $3',
        [titulo, descricao, usuarioId]
    )
}

export async function deletarPostagem(id) {
    await client.query('DELETE FROM posts WHERE id = $1',
        [id]
    )
}

export async function criarComentario(usuarioId, postId, conteudo) {
    await client.query(
        "INSERT INTO comentarios(usuario_id, post_id, conteudo) VALUES($1, $2, $3)",
        [usuarioId, postId, conteudo]
    )
}

export async function deletarComentario(commentId, postId, usuario_id, postagemUsuarioId) {
    const response = await client.query('DELETE FROM comentarios WHERE id = $1 AND post_id = $2 AND (usuario_id = $3 or $3 = $4)',
        [commentId, postId, usuario_id, postagemUsuarioId]
    )

    return response.rowCount > 0
}

export async function buscarComentariosPost(postId) {
    const response = await client.query(
        "SELECT usuarios.nome, usuarios.foto_url, comentarios.id, comentarios.usuario_id, comentarios.post_id, comentarios.conteudo, comentarios.criado_em FROM comentarios JOIN usuarios ON usuarios.id = comentarios.usuario_id WHERE comentarios.post_id = $1",
        [postId]
    )

    return response.rows
}

export async function curtirPostagem(postId, usuarioId) {
    await client.query("INSERT INTO reacoes(post_id, usuario_id, curtiu) VALUES($1, $2, TRUE) ON CONFLICT (usuario_id, post_id) DO UPDATE SET curtiu = NOT reacoes.curtiu",
        [postId, usuarioId]
    )
}
