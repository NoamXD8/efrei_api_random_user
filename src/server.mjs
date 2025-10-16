import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';

import config from './config.mjs';
import routes from './controllers/routes.mjs';
import Pipeline from './controllers/pipeline.mjs';
import RandomUserController from './controllers/randomUser.mjs';
import JokeController from './controllers/joke.mjs';
import AggregateController from './controllers/aggregateController.mjs';
import DarkDataController from './controllers/darkData.mjs';

// Server

const Server = class Server {
  constructor() {
    this.app = express();
    this.config = config[process.argv[2]] || config.development;
  }

  // Connexion à MongoDB
  async dbConnect() {
    try {
      const host = this.config.mongodb;

      this.connect = await mongoose.createConnection(host, {
        useNewUrlParser: true,
        useUnifiedTopology: true
      });

      const close = () => {
        this.connect.close((error) => {
          if (error) {
            console.error('[ERROR] api dbConnect() close() -> mongodb error', error);
          } else {
            console.log('[CLOSE] api dbConnect() -> mongodb closed');
          }
        });
      };

      this.connect.on('error', (err) => {
        setTimeout(() => {
          console.log('[ERROR] api dbConnect() -> mongodb error');
          this.connect = this.dbConnect(host);
        }, 5000);
        console.error(`[ERROR] api dbConnect() -> ${err}`);
      });

      this.connect.on('disconnected', () => {
        setTimeout(() => {
          console.log('[DISCONNECTED] api dbConnect() -> mongodb disconnected');
          this.connect = this.dbConnect(host);
        }, 5000);
      });

      process.on('SIGINT', () => {
        close();
        console.log('[API END PROCESS] api dbConnect() -> close mongodb connection');
        process.exit(0);
      });
    } catch (err) {
      console.error(`[ERROR] api dbConnect() -> ${err}`);
    }
  }

  // Sécurity : headers, cors, disable powered-by
  security() {
    this.app.use(helmet());
    this.app.disable('x-powered-by');

    const corsOptions = {
      origin: ['http://localhost:3000'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      credentials: true
    };
    this.app.use(cors(corsOptions));
  }

  // Middlewares
  middleware() {
    this.app.use(compression());
    this.app.use(bodyParser.urlencoded({ extended: true }));
    this.app.use(bodyParser.json());
  }

  routes() {
    new RandomUserController(this.app);
    new JokeController(this.app);
    new Pipeline(this.app);
    new AggregateController(this.app);
    new DarkDataController(this.app);
    new routes.Users(this.app, this.connect);

    this.app.get('/', (req, res) => {
      res.status(200).json({
        code: 200,
        message: 'Hello World!'
      });
    });
}

  // Lancement du serveur
  async run() {
    try {
      await this.dbConnect();
      this.security();
      this.middleware();
      this.routes();
      this.app.listen(this.config.port, () => {
        console.log(`[START] API lancée sur le port ${this.config.port}`);
      });
    } catch (err) {
      console.error(`[ERROR] Server -> ${err}`);
    }
  }
};

export default Server;
