import axios from 'axios';

class JokeController {
  constructor(app) {
    this.app = app;
    this.registerRoutes();
  }

  registerRoutes() {
    this.app.get('/joke', async (req, res) => {
      try {
        const {
          category = 'Any',
          type,
          blacklistFlags,
          lang,
          safeMode
        } = req.query;

        const params = {
          ...(type && { type }),
          ...(blacklistFlags && { blacklistFlags }),
          ...(lang && { lang })
        };

        // Construire l’URL
        const url = `https://v2.jokeapi.dev/joke/${category}${
          safeMode !== undefined ? '?safe-mode' : ''
        }`;

        const { data } = await axios.get(url, { params });

        if (data.error) {
          return res.status(500).json({
            message: 'Erreur JokeAPI',
            details: data
          });
        }

        const joke = data.type === 'single'
          ? {
            joke: data.joke
          }
          : {
            setup: data.setup,
            delivery: data.delivery
          };

        return res.status(200).json(joke);
      } catch (err) {
        console.error('[ERROR] /joke ->', err.message);
        return res.status(500).json({
          message: 'Erreur lors de la récupération de la blague.'
        });
      }
    });
  }
}

export default JokeController;
