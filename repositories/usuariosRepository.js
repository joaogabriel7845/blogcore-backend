import client from "../db.js";

export async function buscarUsuarioEmail(email) {
    const response = await client.query("SELECT * FROM usuarios WHERE email = $1",
        [email]
    )
    return response.rows[0]
}

export async function buscarUsuarioId(id) {
    const response = await client.query("SELECT id, nome, email, bio, foto_url FROM usuarios WHERE id = $1",
        [id]
    )

    return response.rows[0]
}

export async function criarUsuario(nome, email, senhaHash) {
    await client.query("INSERT INTO usuarios(nome, email, senha_hash) VALUES($1, $2, $3)",
        [nome, email, senhaHash]
    )
}

export async function atualizarNome(nome, id) {
    await client.query("UPDATE usuarios SET nome = $1 WHERE id = $2", 
        [nome, id]
    )
}

export async function atualizarBio(bio, id) {
    await client.query('UPDATE usuarios SET bio = $1 WHERE id = $2',
        [bio, id]
    )
}

export async function atualizarFoto(foto, id) {
    await client.query('UPDATE usuarios SET foto_url = $1 WHERE id = $2',
        [foto, id]
    )
}

export async function seguirUsuario(idUserLogged, idUserFollow) {
    await client.query('INSERT INTO follows VALUES($1, $2)',
        [idUserLogged, idUserFollow]
    )
}

export async function estaSeguindo(idUserLogged, idUserFollow) {
    const response = await client.query('SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2',
        [idUserLogged, idUserFollow]
    )

    return response.rowCount > 0
}

export async function deixarDeSeguir(idUserLogged, idUserFollow) {
    await client.query(
        "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
        [idUserLogged, idUserFollow]
    )
}

export async function quantSeguidores(id) {
    const response = await client.query(
        "SELECT COUNT(*) AS total FROM follows WHERE following_id = $1",
        [id]
    )

    return Number(response.rows[0].total)
}
export async function quantSeguindo(id) {
    const response = await client.query(
        "SELECT COUNT(*) AS total FROM follows WHERE follower_id = $1",
        [id]
    )

    return Number(response.rows[0].total)
}
