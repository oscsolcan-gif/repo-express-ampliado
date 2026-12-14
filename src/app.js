// SERVIDOR: carga la configuración, pide la conexión con la base de datos, monta las rutas y escucha.

// 1. Primero los paquetes externos. "dotenv/config" carga el .env en process.env: tiene que ir
//    antes de nuestros módulos y antes de leer cualquier variable (PORT, URI).
import express from 'express';
import 'dotenv/config';
import helmet from 'helmet';
// 2. Después, los nuestros (convención, no regla del lenguaje).
//    productosRoutes se importa pero hoy no se monta (ver el punto 7).
import serviciosRoutes from './routes/serviciosRoutes.js';
import productosRoutes from './routes/productosRoutes.js';
import { dbConnect } from './config/db-connect.js';

const app = express();

// 3. Cabeceras de seguridad. Va arriba, antes de las rutas: el orden de carga manda.
app.use(helmet());

// 4. El puerto: el del .env o de Render (variable PORT) y, si no hay, el 3000
const port = process.env.PORT || 3000;

// 5. Lectores del cuerpo. Sin ellos, en Express 5 req.body vale undefined.
//    json -> lo que manda Postman o fetch con application/json
//    urlencoded -> lo que manda un <form> normal de HTML
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 6. Base de datos. Se pide la conexión y NO se espera a que termine: el servidor sigue
//    y abre el puerto (punto 9), como en clase. Mientras no haya base, las peticiones
//    contestan 500. Si la conexión acaba fallando, avisamos y paramos el servidor.
dbConnect()
    .then((mensaje) => {
        console.log(mensaje);
    })
    .catch((error) => {
        // Mostramos el aviso (y el motivo original, guardado en "cause")
        // en la consola del servidor, nunca en una respuesta HTTP.
        console.error(error.message, error.cause?.message ?? '');
        // process.exit(1): terminar con código 1 significa "terminó con error". Así Render
        // (o quien lance el servidor) sabe que algo falló y no cree que está funcionando.
        process.exit(1);
    });

// 7. Rutas, todas bajo el prefijo /api/v1.
//    La de productos está desactivada hasta que el enunciado la pida: se activa quitando "//".
app.use('/api/v1', serviciosRoutes);
//app.use('/api/v1', productosRoutes);

// 8. Manejador de errores. Express lo reconoce porque tiene CUATRO parámetros (error, req, resp, next)
//    y tiene que ir después de las rutas. Recoge lo que no llega a nuestros controladores,
//    como un Body con el JSON mal escrito: sin él, Express contesta una página HTML con la
//    traza del error y rutas internas del servidor (exposición de información).
//    "next" no se usa, pero hace falta: sin el cuarto parámetro, Express no lo trata como manejador de errores.
app.use((error, req, resp, next) => {
    // express.json() marca así un JSON que no se puede leer: lo ha mandado mal quien llama -> 400
    if (error.type === 'entity.parse.failed') {
        return resp.status(400).json({ ok: false, msg: 'El Body no es un JSON válido' });
    }
    // Cualquier otro fallo: el detalle a la consola del servidor y al cliente, un mensaje genérico
    console.error(error);
    return resp.status(500).json({
        ok: false,
        msg: 'Error de servidor, póngase en contacto con el administrador'
    });
});

// 9. El servidor se pone a la escucha
app.listen(port, () => {
    console.log(`Servidor a la escucha del puerto ${port}`);
});
