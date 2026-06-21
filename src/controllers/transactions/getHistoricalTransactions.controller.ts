import type { FastifyReply, FastifyRequest } from "fastify";
import type { GetHistoricalTransactionsQuery } from "../../schemas/transaction.schema";
import utc from "dayjs/plugin/utc";
import dayjs from "dayjs";
import prisma from "../../config/prisma";
import "dayjs/locale/pt-br"; // Importando locale para português do Brasil

dayjs.locale("pt-br"); // Configurando o locale para português do Brasil

//conforme a documentação de dayjs para utilizar o sincronismo utc para ficar alinhado com o banco de dados
dayjs.extend(utc);

export const getHistoricalTransactons = async (
    request: FastifyRequest<{ Querystring: GetHistoricalTransactionsQuery }>,
    reply: FastifyReply
): Promise<void> => {
    const userId = request.userId;//userId => request.userId;

    if (!userId) {
        reply.status(401).send({ error: "Usuário não autenticado" });
        return;
    }

    const { month, year, months = 6 } = request.query;

    const baseDate = new Date(year, month - 1, 1); // mês é 0-indexado em JavaScript

    const startDate = dayjs.utc(baseDate) // criando a data base
        .subtract(months - 1, "month")
        .startOf("month")
        .toDate(); // primeiro dia do mês inicial
    // Ajustando o final do período para o último dia do mês final
    const endDate = dayjs.utc(baseDate).endOf("month").toDate(); // último dia do mês final

    try {
        const transactions = await prisma.transaction.findMany({
            where: {
                userId,
                date: {
                    gte: startDate,//gte: gran than or equal to (maior ou igual a )
                    lte: endDate,//lte: less than or equal to (menor ou igual a )
                },
            }, select: {
                amount: true,
                type: true,
                date: true,
            },
    
        });

        //console.log(transactions);
        // Agrupar transações por mês

        const monthlyData = Array.from({ length: months }, (_, i) => {
            const date = dayjs.utc(baseDate).subtract(months - 1 - i, "month");
            return {
                name: date.format("MMM/YYYY"),
                income: 0,
                expenses: 0,
            };
        });

        //console.log(monthlyData);
        transactions.forEach(transaction => {
            const monthKey = dayjs.utc(transaction.date).format("MMM/YYYY"); 
            const monthData = monthlyData.find(m => m.name === monthKey);
            
            //console.log(monthData);
            if (monthData) {
                if(transaction.type === "income") {
                    monthData.income += transaction.amount;
                } else {
                    monthData.expenses += transaction.amount;
                }
            }
        });
        reply.send({ history: monthlyData })

    } catch (err) {

    }
};