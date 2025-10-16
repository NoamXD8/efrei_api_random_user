import axios from 'axios';

const RANDOMMER_API_KEY = '7dbf2b2392a0490899f0a8b0822680b6';

const headers = {
  'X-Api-Key': RANDOMMER_API_KEY
};

// --- Fonctions utilitaires pour les appels externes ---

const getRandomUser = () =>
  axios.get('https://randomuser.me/api/').then((res) => res.data.results[0]);

const getPhone = () =>
  axios
    .get('https://randommer.io/api/Phone/Generate?CountryCode=FR&Quantity=1', { headers })
    .then((res) => res.data);

const getIBAN = () =>
  axios.get('https://randommer.io/api/Finance/Iban/FR', { headers }).then((res) => res.data);

const getCreditCard = () =>
  axios
    .get('https://randommer.io/api/Card?type=AmericanExpress', { headers })
    .then((res) => res.data);

const getFullName = () =>
  axios
    .get('https://randommer.io/api/Name?nameType=fullname&quantity=1', { headers })
    .then((res) => res.data);

const getRandomName = () => {
  const firstNames = ['Alex', 'Camille', 'Julien', 'Sophie', 'Léa', 'Maxime', 'Noah', 'Emma'];
  const lastNames = ['Martin', 'Dubois', 'Bernard', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand'];
  const first = firstNames[Math.floor(Math.random() * firstNames.length)];
  const last = lastNames[Math.floor(Math.random() * lastNames.length)];
  return Promise.resolve(`${first} ${last}`);
};

const getPetAnimal = () => {
  const animals = [
    'Dog',
    'Cat',
    'Rabbit',
    'Parrot',
    'Hamster',
    'Goldfish',
    'Turtle',
    'Horse',
    'Snake',
    'Pig',
    'Sheep',
    'Duck',
    'Chicken',
    'Cow',
    'Donkey',
    'Goose',
    'Pigeon',
    'Mouse',
    'Rat',
    'Squirrel',
    'Peacock',
    'Monkey',
    'Elephant',
    'Tiger',
    'Lion',
    'Leopard',
    'Bear',
    'Panda',
    'Kangaroo',
    'Koala',
    'Crocodile',
    'Wolf'
  ];

  const random = animals[Math.floor(Math.random() * animals.length)];
  return Promise.resolve({ name: random });
};

// --- Classe principale du pipeline ---

class Pipeline {
  constructor(app) {
    this.app = app;
    this.registerRoute();
  }

  registerRoute() {
    // 🔹 1. Route /profile : agrégation complète
    this.app.get('/profile', async (req, res) => {
      try {
        const [user, phone, iban, card, fullname, randomName, petAnimal] = await Promise.all([
          getRandomUser(),
          getPhone(),
          getIBAN(),
          getCreditCard(),
          getFullName(),
          getRandomName(),
          getPetAnimal()
        ]);

        const result = {
          generatedData1: { user },
          generatedData2: {
            phone,
            iban,
            card,
            fullname,
            randomName,
            petAnimal
          }
        };

        res.status(200).json(result);
      } catch (err) {
        console.error('[ERROR] /profile ->', err.message);
        res
          .status(500)
          .json({ message: 'Erreur lors de la récupération des données enrichies.' });
      }
    });

    this.app.get('/generate', async (req, res) => {
      try {
        const randomName = await getRandomName();
        const randomAnimal = await getPetAnimal();

        const generated = {
          id: Math.random().toString(36).substring(2, 8),
          number: Math.floor(Math.random() * 1000),
          date: new Date().toISOString(),
          randomName,
          animal: randomAnimal.name
        };

        res.status(200).json(generated);
      } catch (err) {
        console.error('[ERROR] /generate ->', err.message);
        res.status(500).json({ message: 'Erreur lors de la génération des données.' });
      }
    });
  }
}

export default Pipeline;
