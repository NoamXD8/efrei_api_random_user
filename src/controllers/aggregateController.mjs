import axios from 'axios';


class AggregateController {
  constructor(app) {
    this.app = app;
    this.registerRoutes();
  }

  registerRoutes() {
    this.app.get('/mix', async (req, res) => {
      try {
        const baseUrl = `http://localhost:${process.env.PORT || 3000}`;

        const [jokeRes, userRes, randommerRes] = await Promise.all([
          axios.get(`${baseUrl}/joke`),
          axios.get(`${baseUrl}/random-user`),
          axios.get(`${baseUrl}/generate`)
        ]);

        const aggregatedData = {
          joke: jokeRes.data,
          user: userRes.data,
          generated: randommerRes.data
        };

        return res.status(200).json(aggregatedData);
      } catch (err) {
        console.error('[ERROR] /mix ->', err.message);
        return res.status(500).json({ message: 'Erreur dans l’agrégation des données.' });
      }
    });
  }
}

export default AggregateController;
