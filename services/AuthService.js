import bcrypt from "bcrypt"
import jwt from 'jsonwebtoken'
import 'dotenv/config'
import { buscarUsuarioEmail, criarUsuario } from "../repositories/usuariosRepository.js";


export class AuthService {

    async registrar(nome, email, senha) {

        const usuarioExistente = await buscarUsuarioEmail(email)

        if (usuarioExistente) {
            throw new Error("EMAIL_JA_CADASTRADO");
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await criarUsuario(nome, email, senhaHash)

    }

    async login(email, senha) {

        const usuario = await buscarUsuarioEmail(email)

        if (!usuario) {
            throw new Error("CREDENCIAIS_INVALIDAS")
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash)

        if (senhaCorreta) {
            const secretKey = process.env.JWT_SECRET

            const token = jwt.sign({id: usuario.id, nome: usuario.nome}, secretKey, {
                expiresIn: "1h"
            })

            return token

        } else {
            throw new Error("CREDENCIAIS_INVALIDAS")
        }


    }

    async validateToken(token) {
        try {
            jwt.verify(token, process.env.JWT_SECRET)
        } catch (error) {
            throw new Error("TOKEN_INVALIDO")
        }
    }

}