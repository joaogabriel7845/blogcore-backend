export class AuthController {
    constructor(authService) {
        this.authService = authService
    }

    async register(req, res) {
        const { nome, email, senha } = req.body;

        try {
            await this.authService.registrar(nome, email, senha)
            return res.status(201).send();
        } catch (error) {
            if(error.message === "EMAIL_JA_CADASTRADO") {
                return res.status(409).send({ message: "Email já cadastrado" });
            }
            return res.status(500).send({ message: "Erro interno no servidor" });
        }
    }

    async login(req, res) {
        const { email, senha } = req.body;

        try {
            const token = await this.authService.login(email, senha)
            return res.status(200).send({ token })
        } catch (error) {
            if(error.message === "CREDENCIAIS_INVALIDAS") {
                return res.status(401).send({ message: "E-mail ou senha inválidos" })
            }
            return res.status(500).send({ message: "Erro interno no servidor" });
        }
    }

    async validateToken(req, res) {
        const authorization = req.headers.authorization


        if(!authorization) {
            return res.status(401).send({ message: "Token não fornecido" })
        }

        const token = authorization.split(" ")[1]

        try {
            await this.authService.validateToken(token)
            return res.send()
        } catch (error) {
            return res.status(401).send({ message: "Token inválido ou expirado"})
        }

    }
}