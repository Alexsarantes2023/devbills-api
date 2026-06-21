import type { FastifyInstance } from "fastify";
import createTransaction from "../controllers/transactions/createTransaction.controller";
import { zodToJsonSchema } from "zod-to-json-schema";
import { createTransactionSchema, deleteTransactionSchema, getHistoricalTransactionsSchema, getTransactionsSchema, getTransactionsSummarySchema } from "../schemas/transaction.schema";
import { getTransactions } from "../controllers/transactions/getTransactions.controller";
import { getTransactionsSummary } from "../controllers/transactions/getTransactionSummary.controller";
import { deleteTransaction } from "../controllers/transactions/deleteTransaction.controller";
import { authMiddleware } from "../middlewares/auth.middlewares";
import { getHistoricalTransactons } from "../controllers/transactions/getHistoricalTransactions.controller";




const transactionRoutes = async (fastify: FastifyInstance) => {

    fastify.addHook('preHandler', authMiddleware);


    // Criação
    fastify.route({
        method: "POST",
        url: "/",
        schema: {
            body: zodToJsonSchema(createTransactionSchema),
        },
        //manipulador handler por controler criando transação
        handler: createTransaction,
    });

    // Buscar com Filtros
    //fastify.route({method: 'GET', url: '/', schema:  {querystring: zodToJsonSchema(getTransactionsSchema)}, handler: getTransactions,});
    
    fastify.route({
        method: 'GET',
        url: '/',
        schema: {
            querystring: zodToJsonSchema(getTransactionsSchema)
        },
        //manipulador handler por controler trazendo transações	
        handler: getTransactions,
    });

    // Buscar resumo summary da tela de graficos
    fastify.route({
        method: 'GET',
        url: '/summary',
        schema: {
            querystring: zodToJsonSchema(getTransactionsSummarySchema),
        },
        //manipulador handler por controler trazendo dados
        handler: getTransactionsSummary,
    });

        // Histórico de transações
    fastify.route({
        method: 'GET',
        url: '/historical',
        schema: {
            querystring: zodToJsonSchema(getHistoricalTransactionsSchema),
        },
        //manipulador handler por controler trazendo dados
        handler: getHistoricalTransactons,
    });

    //Deletar
    fastify.route({
        method: 'DELETE',
        url: '/:id',
        schema: {
            params: zodToJsonSchema(deleteTransactionSchema),
        },
        handler: deleteTransaction,
    });
};


// queryString - filtros / body - vários infos
// params - uma informacao / id

export default transactionRoutes;
