import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration.js';
import axios from 'axios';

dayjs.extend(duration);

class DarkDataController {
  constructor(app) {
    this.app = app;
    this.registerRoutes();
  }

  async fetchData() {
    const randomUserPromise = axios.get('http://localhost:3000/random-user');
    const jokePromise = axios.get('http://localhost:3000/joke');
    const generatePromise = axios.get('http://localhost:3000/generate');

    const [userRes, jokeRes, generateRes] = await Promise.all([
      randomUserPromise,
      jokePromise,
      generatePromise
    ]);

    return {
      user: userRes.data,
      joke: jokeRes.data,
      generated: generateRes.data
    };
  }

  computeDarkData(data) {
    const { user, joke } = data;

    // Dates avec dayjs
    const dob = user.dob ? dayjs(user.dob) : null;
    const registered = user.registered ? dayjs(user.registered) : null;
    const now = dayjs();

    // Age exact
    let ageExact = 'Date de naissance non disponible';
    if (dob) {
      const ageYears = now.diff(dob, 'year');
      const ageMonths = now.diff(dob.add(ageYears, 'year'), 'month');
      const ageDays = now.diff(dob.add(ageYears, 'year').add(ageMonths, 'month'), 'day');
      ageExact = `${ageYears} ans ${ageMonths} mois ${ageDays} jours`;
    }

    // Jours depuis inscription
    let daysSinceRegistration = 'Date d\'inscription non disponible';
    if (registered) {
      daysSinceRegistration = now.diff(registered, 'day');
    }

    // Identifiant unique user (base64 du nom + email)
    const userUniqueId = Buffer.from(user.name + user.email).toString('base64');

    // Longueur de la blague (setup + delivery ou joke simple)
    const jokeText = joke.setup ? joke.setup + joke.delivery : joke.joke || '';
    const jokeLength = jokeText.length;

    return {
      ageExact,
      daysSinceRegistration,
      userUniqueId,
      jokeLength
    };
  }

  registerRoutes() {
    this.app.get('/darkdata', async (req, res) => {
      try {
        const data = await this.fetchData();

        const darkData = this.computeDarkData(data);

        res.status(200).json(darkData);
      } catch (err) {
        console.error('[ERROR] /darkdata ->', err.message);
        res.status(500).json({
          message: 'Erreur lors de la récupération des données dérivées.'
        });
      }
    });
  }
}

export default DarkDataController;
