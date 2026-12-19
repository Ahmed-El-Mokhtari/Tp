// Données fictives : à remplacer par des appels Axios vers l'API Laravel.
const wait = (ms = 700) => new Promise((r) => setTimeout(r, ms));

export const DEMO = { email: 'demo@atelia.com', password: 'Demo1234' };
export const VALID_OTP = '123456';

const demoUser = { firstName: 'Sofia', lastName: 'Demo', email: DEMO.email, city: 'Fès' };

export async function login({ email, password }) {
  await wait();
  if (email.toLowerCase() === DEMO.email && password === DEMO.password) return demoUser;
  throw new Error('Adresse e-mail ou mot de passe incorrect.');
}
export async function loginDemo() {
  await wait(500);
  return demoUser;
}
export async function register() { await wait(); return { sent: true }; }
export async function verifyEmail({ code, data }) {
  await wait();
  if (code !== VALID_OTP) throw new Error('Code incorrect. Vérifiez les 6 chiffres reçus par e-mail.');
  return { firstName: data.firstName, lastName: data.lastName, email: data.email, city: data.city };
}
export async function resendCode() { await wait(500); return { sent: true }; }
export async function forgotPassword() { await wait(); return { sent: true }; }
