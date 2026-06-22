import express, { Request, Router } from "express";
import jwt from "jsonwebtoken";
import "dotenv/config";

import bcrypt from "bcrypt";
import prisma from "../lib/prisma";
import { authenticate } from "../middlewares/auth";

const app = Router();
const JWT_SECRET = process.env.JWT_SECRET ?? "sesisenai";

//////////////////////////////// Login do Usuário /////////////////////////////
//Retorna o tipo do usuário
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const usuario = await prisma.usuario.findUnique({
        where: { email }
    });

    if (!usuario) {
        return res.status(400).json({ erro: "Login inválido" });
    }

    if (!(await bcrypt.compare(password, usuario.password))) {
        return res.status(401).json({ error: "Credenciais inválidas" })
    }

    const token = jwt.sign(
        {
            userId: usuario.id,
            nome: usuario.nome,
            tipoUsuario: usuario.tipoUsuario
        },
        JWT_SECRET,
        { expiresIn: "8h" }
    );
    return res.status(200).json({
        mensagem: "Login realizado com sucesso",
        token
    });
});

///////////////////////////////Cadastro do usuário//////////////////////
app.post("/cadastro", async (req, res) => {
    const { nome, email, telefone, cpf, password, tipoUsuario, codigoFuncionario } = req.body;

    const usuarioExistente = await prisma.usuario.findFirst({   //para ver se o usuario existe
        where: { OR: [{ email }, { cpf }] }   // verifica se ja existe esse email ou se ja existe o cpf
    })

    if (usuarioExistente) {
        return res.status(400).json({ error: "Usuário já existe" })
    }

    //Criptografar senha
    const senhaCriptografada = await bcrypt.hash(password, 10)


    //Cria usuário
    const usuario = await prisma.usuario.create({
        data: {
            nome,
            email,
            telefone,
            cpf,
            tipoUsuario: "aluno",
            password: senhaCriptografada
        }
    })

    res.status(201).json({
        mensagem: "Cadastro realizado com sucesso",
        usuario
    })
});

//////////////////// informações do perfil ///////////////////


app.get("/me", authenticate, async (req: Request, res) => {
    let userId = req.user?.userId

    if (!userId) {
        res.status(401).json({ "error": "usuario não logado" })
    }

    const users = await prisma.usuario.findUnique({
        where: {
            id: userId
        },
        include: {
            pedidos: {
                include: {
                    itens: {
                        include: {
                            alimento: true
                        }
                    }
                }
            }
        }
    })

    return res.status(200).json(users)
})


export default app