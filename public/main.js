const popup = document.getElementById('lead-popup');
const openPopupBtn = document.getElementById('open-popup');
const closePopupBtn = document.getElementById('close-popup');
const footerPopupBtn = document.getElementById('open-popup-footer');
const form = document.getElementById('lead-form');
const formMessage = document.getElementById('form-message');

function openPopup() {
  popup.classList.remove('hidden');
}

function closePopup() {
  popup.classList.add('hidden');
}

// Show popup on page load after a short delay
window.addEventListener('load', () => {
  setTimeout(openPopup, 800);
});

openPopupBtn.addEventListener('click', openPopup);
closePopupBtn.addEventListener('click', closePopup);

if (footerPopupBtn) {
  footerPopupBtn.addEventListener('click', openPopup);
}

popup.addEventListener('click', (e) => {
  if (e.target === popup) {
    closePopup();
  }
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMessage.textContent = '';
  formMessage.className = 'form-message';

  const payload = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    state: form.state.value.trim(),
    city: form.city.value.trim(),
    course: form.course.value,
    consent: form.consent.checked,
  };

  try {
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Something went wrong. Please try again.');
    }

    formMessage.textContent = 'Thank you! Our counsellor will contact you shortly.';
    formMessage.classList.add('success');
    form.reset();
  } catch (error) {
    formMessage.textContent = error.message;
    formMessage.classList.add('error');
  }
});
