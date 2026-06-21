import type { FastifyReply, FastifyRequest } from "fastify";
import admin from "firebase-admin";


declare module "fastify" {
    interface FastifyRequest {
        userId?: string; // Adiciona a propriedade userId ao request
    }
}   

export const authMiddleware = async (
    request: FastifyRequest,
    reply: FastifyReply,
):Promise<void> => {
     const authHeader = request.headers.authorization;
   // const authHeader ="Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjQ3YWU0OWM0YzlkM2ViODVhNTI1NDA3MmMzMGQyZThlNzY2MWVmZTEiLCJ0eXAiOiJKV1QifQ.eyJuYW1lIjoiQWxleHNhbmRybyBBLiBBcmFudGVzIiwicGljdHVyZSI6Imh0dHBzOi8vbGgzLmdvb2dsZXVzZXJjb250ZW50LmNvbS9hL0FDZzhvY0tVOXdIcTh6UzV1elRIVDIxV0c5cWVLMkJZTDE2N1QyT2s1MDFFVGJJSHJ2LW9nQVk9czk2LWMiLCJpc3MiOiJodHRwczovL3NlY3VyZXRva2VuLmdvb2dsZS5jb20vZGV2YmlsbHMtNWIyMjYiLCJhdWQiOiJkZXZiaWxscy01YjIyNiIsImF1dGhfdGltZSI6MTc1MjA4Njg1NSwidXNlcl9pZCI6ImhCQjFmR2JIMjRUTXl5MkJGRkdqa1g4M05wTjIiLCJzdWIiOiJoQkIxZkdiSDI0VE15eTJCRkZHamtYODNOcE4yIiwiaWF0IjoxNzUyMDkyMjAzLCJleHAiOjE3NTIwOTU4MDMsImVtYWlsIjoiYWxleHNhcmFudGVzMjAyM0BnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwiZmlyZWJhc2UiOnsiaWRlbnRpdGllcyI6eyJnb29nbGUuY29tIjpbIjEwNTMyMjgyMzQ2NzUyMjAzMzEyMSJdLCJlbWFpbCI6WyJhbGV4c2FyYW50ZXMyMDIzQGdtYWlsLmNvbSJdfSwic2lnbl9pbl9wcm92aWRlciI6Imdvb2dsZS5jb20ifX0.Hq6dN4Ru4atax_7Ze4SXCMJkcVBuWHW8h44cIMlEYezksfMcBo5gYJmWQp7jAbXJIKggAktYz-N40vJ3e8o-pSyx4dns_9GO2NH8CofeEnh9njksCQZopZHoV48WCWTl6rSRUwwMeOR35D9bYfWutinDbvNeJMvWTcHf-SEF9ArcaO55px2k1f14YYBjZyRLN7s99g8PHrto2aF6qiXCkiBQ98gwjkgXWNQo_B5LGe7dpNe3eRDnnwH4YG-_v571fg2RoZJoyC5nG1O2uZkvsZJi1SuJxKuxVGrtSH_nOSFFLE7lpaG_DAGDL98_tCY5yH4KFplMbePANQKlRyg8MA";
    
    if (!authHeader || !authHeader.startsWith("Bearer ")){
        reply.code(401).send({ error: "Token de autorização não fornecido" });
        return
    }

    // const token = authHeader.split(" ")[1]; segundo modo de fazer a mesma coisa que o de baixo
    const token = authHeader.replace("Bearer ", "")

    try {
        const decodedToken = await admin.auth().verifyIdToken(token);

        request.userId = decodedToken.uid; // Atribui o userId do token ao request para uso posterior
    } catch (err) {
        request.log.error("Erro ao verificar o token:", err)
        reply.code(401).send({ error: "Token de autorização inválido ou expirado" })
    }
};