import { Request, Router } from "express"; // Importa o Router do express (para criar rotas separadas)

import prisma from "../lib/prisma"; //Importa conexão com o banco (prisma)
import { authenticate } from "../middlewares/auth";
const app = Router(); // Cria um mini servidor de rotas


app.post("/pedido", authenticate, async (req: Request, res) => { //Rota para criar o pedido
    const {  itens } = req.body; // Pega os dados enviados do body
    try {

 console.log( req)

        let userId = req.user?.userId

        if(!userId) {
            res.status(401).json({"error": "usuario não logado"})
        }

        // Calcular pedido automaticamente
        const alimentosIds = itens.map((item: any) => item.alimentoId); // pega todos os ids dos alimentos
        const alimentos = await prisma.alimento.findMany({ // busca os alimentos no banco
            where: {
                id: { in: alimentosIds }
            }
        });

        let totalCalculado = 0; // calcula o total
        itens.forEach((item: any) => {
            const alimento = alimentos.find(a => a.id === item.alimentoId);
            if (alimento) {
                totalCalculado += alimento.preco * item.quantidade;
            }


        });
        const pedido = await prisma.pedido.create({  //Cria um novo pedido no banco
            data: {
                status: "pendente", // começa como pendente
                total: totalCalculado,
                senha: Math.floor(Math.random() * 1000), // Gera uma senha aleatória para o pedido
                pagamento: {
                    create: {
                        valor: totalCalculado
                    }
                },
                usuario: {
                    connect: { id: userId }
                },
                itens: { // cria os itens do pedido
                    create: itens.map((item: { quantidade: number; alimentoId: number; }) => ({
                        quantidade: item.quantidade,
                        alimentoId: item.alimentoId
                    }))
                }
            },

            include: {  // Pra já retornar os itens junto
                itens: true
            }
        });
        res.status(201).json(pedido); // Retorna caso dê certo
    } catch (error) {
        console.log(error); // Mostra erro no terminal
        res.status(500).json({ error: "Erro ao criar pedido" }); // Caso dê erro, dá erro
    }
});

////////////////////////////////////////////Status Pedido ///////////////////////////////////////
app.put("/pedido/:id/status", async (req, res) => {
    const { id } = req.params; // pega o id do pedido pela url
    const status = req.body.status; // req.body   dados enviados, o status ta no body
    try {
        const pedidoAtualizado = await prisma.pedido.update({
            where: {
                id: Number(id) // converte para numero

            },
            data: {
                status: req.body.status //  novo status (pendente , concluido e cancelado)

            }
        });
        res.status(200).json(pedidoAtualizado);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Erro ao atualizar status do pedido" })
    }
})



////////////////////////////////////// Listar pedidos do dia ////////////////////////////////////

app.get("/pedido/hoje", async (req, res) => {
    try {
        const inicioDia = new Date(); // pega início do dia (00:00)
        inicioDia.setHours(0, 0, 0, 0);

        const fimDia = new Date(); // pega fim do dia (23:59)
        fimDia.setHours(23, 59, 59, 999);
        // busca pedidos do dia
        const pedidos = await prisma.pedido.findMany({
            where: {
                createdAt: {
                    gte: inicioDia, //gte -> maior ou igual ao começo do dia
                    lte: fimDia // lte -> menor ou igual ao fim do dia
                }
            },
            include: {
                itens: true
            }
        });
        res.status(200).json(pedidos);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Erro ao listar pedidos do dia" });
    }
});



export default app