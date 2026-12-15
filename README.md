# CV site de Salwa Dinar

Site statique (HTML, CSS, JavaScript) et une fonction Vercel, `api/contact.js`, qui envoie les messages du formulaire avec Brevo.

## Variables à créer dans Vercel

Settings > Environment Variables, puis redéployer :

| Nom | Valeur |
| --- | --- |
| `BREVO_API_KEY` | clé API créée dans Brevo |
| `BREVO_SENDER` | adresse d'expéditeur validée dans Brevo |
| `CONTACT_TO` | adresse qui reçoit les messages |

La clé API ne doit jamais être écrite dans le code ni sur GitHub.
