const frontendStatus = document.querySelector('#frontend-status');
const backendStatus = document.querySelector('#backend-status');

frontendStatus.textContent = 'Frontend : OK ✅';

async function checkBackend() {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      throw new Error('Réponse inattendue du serveur');
    }
    const data = await response.json();
    backendStatus.textContent = `Backend : ${data.message} ✅`;
  } catch (error) {
    backendStatus.textContent = 'Backend : inaccessible ❌';
    console.error(error);
  }
}

checkBackend();
