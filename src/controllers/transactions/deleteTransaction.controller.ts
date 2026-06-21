import { FastifyReply, FastifyRequest } from "fastify";
import { DeleteTransactionParams } from "../../schemas/transaction.schema";
import prisma from "../../config/prisma";

export const deleteTransaction = async (
    request: FastifyRequest<{ Params: DeleteTransactionParams }>,
    reply: FastifyReply,
): Promise<void> => {
    const userId = request.userId;//userId => request.userId;
    const { id } = request.params;

    if (!userId) {
        reply.status(401).send({ error: "Usuário não autenticado" });
        return;
    }

    try {

        const transaction = await prisma.transaction.findFirst({
            where: {
                id,
            },
        });

        if (!transaction) {
            reply.status(404).send({ error: "ID da transacao inválido" });
            return;
        }

        await prisma.transaction.delete({ where: { id }, });
        reply.status(200).send({ message: "Transação deletada com sucesso" });
    } catch (err) {
        request.log.error({ message: "Erro ao deletar transação", err });
        reply.status(500).send({ error: "Erro interno do servidor, falha ao deletar transacao" });
    }
};