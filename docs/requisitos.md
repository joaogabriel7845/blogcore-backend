# Requisitos

## Autenticação

- RQ01: o sistema deve autenticar o usuário com as informações de email e senha.

- RQ02: o sistema deve guardar a sessão do usuário no navegador.
    - RQ02.1: o sistema deve armazenar no navegador apenas dados não sensíveis da sessão (id, nome e data de expiração).

- RQ03: o sistema deve, ao receber a ação de logout, eliminar a sessão do usuário armazenada no navegador.

- RQ04: o sistema deve, após receber ação de logout, retornar para a página de login e cadastro.

